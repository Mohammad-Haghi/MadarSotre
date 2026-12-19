// The container has no DNS egress. Pin the public site hostname to the host
// nginx address so server-side calls to the public URL stay on the container
// network. Set DNS_PIN to "host=ip,host=ip" to override.
const dns = require("dns");
const pins = new Map();
for (const entry of String(process.env.DNS_PIN || "shop.ebadollah.com=192.168.112.2").split(",")) {
  const idx = entry.indexOf("=");
  if (idx > 0) pins.set(entry.slice(0, idx).trim().toLowerCase(), entry.slice(idx + 1).trim());
}
const originalLookup = dns.lookup;
dns.lookup = function (hostname, options, callback) {
  if (typeof options === "function") { callback = options; options = undefined; }
  const ip = pins.get(String(hostname).toLowerCase());
  if (!ip) return originalLookup.call(dns, hostname, options, callback);
  let opts = options;
  if (typeof opts === "number") opts = { family: opts };
  opts = opts || {};
  if (opts.all) process.nextTick(callback, null, [{ address: ip, family: 4 }]);
  else process.nextTick(callback, null, ip, 4);
};
const originalPromisesLookup = dns.promises.lookup;
dns.promises.lookup = function (hostname, options) {
  const ip = pins.get(String(hostname).toLowerCase());
  if (!ip) return originalPromisesLookup.call(dns.promises, hostname, options);
  const all = Boolean(options && typeof options === "object" && options.all);
  return Promise.resolve(all ? [{ address: ip, family: 4 }] : { address: ip, family: 4 });
};
