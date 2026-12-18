// Forward this phone's TCP connections to the existing production preview.
import { createConnection, createServer, isIPv4 } from "node:net";

const [address, phone] = process.argv.slice(2);
function privateAddress(ip) {
  return isIPv4(ip) && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);
}
if (!privateAddress(address) || !privateAddress(phone) || address === phone) {
  throw new Error("Expected distinct private IPv4 addresses");
}

const server = createServer((client) => {
  if (client.remoteAddress !== phone) {
    client.destroy();
    return;
  }
  const upstream = createConnection({ host: "127.0.0.1", port: 3260 });
  const close = () => { client.destroy(); upstream.destroy(); };
  client.on("error", close).on("close", close);
  upstream.on("error", close).on("close", close);
  client.pipe(upstream).pipe(client);
});
server.listen(3261, address);
setTimeout(() => process.exit(0), 2 * 60 * 60 * 1000).unref();
