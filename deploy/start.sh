#!/bin/sh
# Starts PostgreSQL, the Medusa backend, the Next.js storefront and the public
# reverse proxy on 0.0.0.0:8080. Runs from the release root on container start.
set -eu

REL_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
DATA_DIR=/shop/data
CONFIG_FILE=/shop/config/app.env

if [ -f "$CONFIG_FILE" ]; then
  set -a
  . "$CONFIG_FILE"
  set +a
fi

export PATH="$REL_DIR/node/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
export LD_LIBRARY_PATH="$REL_DIR/pgroot/usr/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export ICU_DATA="$REL_DIR/pgroot/usr/share/icu/76.1"
export HOME="$DATA_DIR/home"
export NODE_ENV=production
export NEXT_TELEMETRY_DISABLED=1

mkdir -p "$HOME" "$DATA_DIR/pgdata" "$DATA_DIR/pg-sock" "$DATA_DIR/static" "$DATA_DIR/private-uploads"

PGBIN="$REL_DIR/pgroot/usr/libexec/postgresql17"
PGDATA="$DATA_DIR/pgdata"
APP_DIR="$REL_DIR/app"
BACKEND_DIR="$APP_DIR/apps/backend"
MEDUSA_DIR="$BACKEND_DIR/.medusa/server"
STOREFRONT_DIR="$APP_DIR/apps/storefront"
DB_NAME="${DB_NAME:-medusa_dtc_starter}"
DNS_PRELOAD="--require $REL_DIR/runtime/dns-pin.cjs"

# Uploaded files persist in the shared data directory.
ln -sfn "$DATA_DIR/static" "$BACKEND_DIR/static" 2>/dev/null || true
if [ -d "$MEDUSA_DIR" ]; then
  ln -sfn "$DATA_DIR/static" "$MEDUSA_DIR/static" 2>/dev/null || true
fi

# A killed container can leave a stale lock file behind.
if [ -f "$PGDATA/postmaster.pid" ]; then
  old_pid=$(head -n 1 "$PGDATA/postmaster.pid" 2>/dev/null || true)
  if [ -n "$old_pid" ] && ! kill -0 "$old_pid" 2>/dev/null; then
    rm -f "$PGDATA/postmaster.pid"
  fi
fi

if [ ! -s "$PGDATA/PG_VERSION" ]; then
  echo "[start] initializing PostgreSQL data directory"
  "$PGBIN/initdb" -D "$PGDATA" -U shop --auth=trust --encoding=UTF8 --locale=C
fi

echo "[start] starting PostgreSQL"
"$PGBIN/postgres" -D "$PGDATA" -p 5432 -k "$DATA_DIR/pg-sock" \
  -c listen_addresses=127.0.0.1 -c shared_buffers=16MB -c max_connections=20 \
  -c work_mem=2MB -c maintenance_work_mem=32MB -c effective_cache_size=128MB &
PG_PID=$!
i=0
while [ "$i" -lt 60 ]; do
  if "$PGBIN/pg_isready" -h 127.0.0.1 -p 5432 -U shop -q >/dev/null 2>&1; then break; fi
  if ! kill -0 "$PG_PID" 2>/dev/null; then echo "[start] PostgreSQL exited" >&2; exit 1; fi
  i=$((i + 1)); sleep 1
done

if ! "$PGBIN/psql" -h 127.0.0.1 -p 5432 -U shop -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'" | grep -q 1; then
  echo "[start] creating database $DB_NAME"
  "$PGBIN/createdb" -h 127.0.0.1 -p 5432 -U shop "$DB_NAME"
fi

echo "[start] running database migrations"
if ! ( cd "$BACKEND_DIR" && ./node_modules/.bin/medusa db:migrate ); then
  echo "[start] migrations failed" >&2
  kill -INT "$PG_PID" 2>/dev/null || true
  exit 1
fi

echo "[start] starting Medusa backend on 127.0.0.1:9000"
( cd "$MEDUSA_DIR" && NODE_OPTIONS="$DNS_PRELOAD" PORT=9000 exec "$BACKEND_DIR/node_modules/.bin/medusa" start ) &
MEDUSA_PID=$!
i=0
while [ "$i" -lt 180 ]; do
  if node -e "fetch('http://127.0.0.1:9000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" >/dev/null 2>&1; then break; fi
  if ! kill -0 "$MEDUSA_PID" 2>/dev/null; then echo "[start] Medusa backend exited" >&2; kill -INT "$PG_PID" 2>/dev/null || true; exit 1; fi
  i=$((i + 1)); sleep 1
done

echo "[start] starting storefront on 127.0.0.1:8001"
( cd "$STOREFRONT_DIR" && NODE_OPTIONS="--max-old-space-size=160 $DNS_PRELOAD" PORT=8001 HOSTNAME=127.0.0.1 exec ./node_modules/.bin/next start -p 8001 -H 127.0.0.1 ) &
STOREFRONT_PID=$!
i=0
while [ "$i" -lt 120 ]; do
  if node -e "fetch('http://127.0.0.1:8001/').then(()=>process.exit(0)).catch(()=>process.exit(1))" >/dev/null 2>&1; then break; fi
  if ! kill -0 "$STOREFRONT_PID" 2>/dev/null; then echo "[start] storefront exited" >&2; kill "$MEDUSA_PID" -INT "$PG_PID" 2>/dev/null || true; exit 1; fi
  i=$((i + 1)); sleep 1
done

cleanup() {
  kill "$PROXY_PID" "$STOREFRONT_PID" "$MEDUSA_PID" 2>/dev/null || true
  kill -INT "$PG_PID" 2>/dev/null || true
  wait 2>/dev/null || true
}
trap cleanup TERM INT HUP

PORT=8080 node "$REL_DIR/runtime/proxy.cjs" &
PROXY_PID=$!
echo "[start] proxy listening on 0.0.0.0:8080"
wait "$PROXY_PID"
