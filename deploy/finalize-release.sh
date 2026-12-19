#!/bin/sh
# Runs inside the shop container as
#   sh finalize-release.sh <release> <previous-release>
# after a release tarball has been extracted into /shop/releases/<release>/app.
# It links the shared Node.js and PostgreSQL runtimes and the node_modules tree
# from the previous release, so the upload only carries application files.
set -eu

RELEASE="$1"
PREV="$2"
REL_DIR="/shop/releases/$RELEASE"
APP_DIR="$REL_DIR/app"
PREV_DIR="/shop/releases/$PREV"
RUNTIME_DIR="/shop/data/runtime"

if [ ! -d "$APP_DIR/apps/backend/.medusa/server" ] || [ ! -d "$APP_DIR/apps/storefront/.next/server" ]; then
  echo "Uploaded release is missing the backend or storefront build output." >&2
  exit 2
fi

cp "$APP_DIR/deploy/start.sh" "$REL_DIR/start.sh"
chmod +x "$REL_DIR/start.sh"
mkdir -p "$REL_DIR/runtime"
cp "$APP_DIR/deploy/runtime/dns-pin.cjs" "$APP_DIR/deploy/runtime/proxy.cjs" "$REL_DIR/runtime/"
rm -rf "$APP_DIR/deploy"

for tool in node pgroot; do
  if [ -d "$RUNTIME_DIR/$tool" ]; then
    cp -al "$RUNTIME_DIR/$tool" "$REL_DIR/$tool"
  elif [ -d "$PREV_DIR/$tool" ]; then
    cp -al "$PREV_DIR/$tool" "$REL_DIR/$tool"
  else
    echo "Missing shared runtime: $tool" >&2
    exit 3
  fi
done

if ! cmp -s "$APP_DIR/pnpm-lock.yaml" "$PREV_DIR/app/pnpm-lock.yaml"; then
  echo "pnpm-lock.yaml changed since $PREV; node_modules cannot be reused." >&2
  echo "See deploy/README.md for the dependency refresh step." >&2
  exit 4
fi

for dir in node_modules apps/backend/node_modules apps/storefront/node_modules; do
  if [ ! -d "$APP_DIR/$dir" ]; then
    cp -al "$PREV_DIR/app/$dir" "$APP_DIR/$dir"
  fi
done

ln -sfn /shop/data/static "$APP_DIR/apps/backend/static"
ln -sfn /shop/data/static "$APP_DIR/apps/backend/.medusa/server/static"

echo "Release $RELEASE prepared (runtime and dependencies linked from $PREV)."
