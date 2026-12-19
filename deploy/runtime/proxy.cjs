// Single public entry point on 0.0.0.0:8080. Routes backend paths to Medusa
// and everything else to the Next.js storefront. Logs go to stdout/stderr.
const http = require("http");

const LISTEN_PORT = Number(process.env.PORT || 8080);
const BIND_HOST = process.env.HOST || "0.0.0.0";
const STOREFRONT_PORT = Number(process.env.STOREFRONT_PORT || 8001);
const MEDUSA_PORT = Number(process.env.MEDUSA_PORT || 9000);
const MEDUSA_PREFIXES = String(
  process.env.MEDUSA_PREFIXES || "/medusa,/app,/admin,/auth,/static,/health"
).split(",").map((value) => value.trim()).filter(Boolean);
const STRIP_PREFIX = "/medusa";

function resolveTarget(rawUrl) {
  const url = new URL(rawUrl || "/", "http://localhost");
  for (const prefix of MEDUSA_PREFIXES) {
    if (url.pathname === prefix || url.pathname.startsWith(prefix + "/")) {
      let path = rawUrl;
      if (prefix === STRIP_PREFIX) {
        path = (url.pathname.slice(STRIP_PREFIX.length) || "/") + url.search;
      }
      return { port: MEDUSA_PORT, path };
    }
  }
  return { port: STOREFRONT_PORT, path: rawUrl };
}

// Next.js builds absolute redirect URLs from its bind address. Point them back
// at the public origin the browser requested.
function rewriteLocation(value, publicOrigin) {
  for (const port of [STOREFRONT_PORT, MEDUSA_PORT]) {
    for (const host of ["127.0.0.1", "localhost", "0.0.0.0"]) {
      for (const scheme of ["https", "http"]) {
        const internal = `${scheme}://${host}:${port}`;
        if (value.startsWith(internal)) return publicOrigin + value.slice(internal.length);
      }
    }
  }
  return value;
}

const server = http.createServer((req, res) => {
  const target = resolveTarget(req.url);
  const headers = { ...req.headers };
  headers["x-forwarded-proto"] = headers["x-forwarded-proto"] || "https";
  headers["x-forwarded-host"] = headers["x-forwarded-host"] || headers.host || "";
  headers["x-forwarded-port"] = headers["x-forwarded-port"] || "443";
  headers["x-forwarded-for"] = headers["x-forwarded-for"] || req.socket.remoteAddress || "";
  const publicOrigin = `https://${headers["x-forwarded-host"] || "shop.ebadollah.com"}`;

  const upstream = http.request(
    { host: "127.0.0.1", port: target.port, path: target.path, method: req.method, headers },
    (upstreamRes) => {
      const responseHeaders = { ...upstreamRes.headers };
      if (typeof responseHeaders.location === "string") {
        responseHeaders.location = rewriteLocation(responseHeaders.location, publicOrigin);
      }
      res.writeHead(upstreamRes.statusCode || 502, responseHeaders);
      upstreamRes.pipe(res);
    }
  );
  upstream.on("error", (error) => {
    console.error(`[proxy] ${req.method} ${req.url} -> 127.0.0.1:${target.port} failed: ${error.message}`);
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Bad Gateway");
    } else {
      res.destroy(error);
    }
  });
  req.on("aborted", () => upstream.destroy());
  req.pipe(upstream);
});

server.on("clientError", (error, socket) => {
  console.error(`[proxy] client error: ${error.message}`);
  if (socket.writable) socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
});

server.listen(LISTEN_PORT, BIND_HOST, () => {
  console.log(
    `[proxy] listening on ${BIND_HOST}:${LISTEN_PORT} (storefront 127.0.0.1:${STOREFRONT_PORT}, medusa 127.0.0.1:${MEDUSA_PORT})`
  );
});

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    console.log(`[proxy] received ${signal}, shutting down`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
