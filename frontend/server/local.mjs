import { createServer } from "node:https";
import { localTLS } from "./tls.mjs";
import next from "next";
import { hosts, boundary } from "./boundary.mjs";

const tls = localTLS();
const app = next({ dev: false });
await app.prepare();
for (const [realm, host] of Object.entries(hosts)) {
  const server = createServer(tls, boundary(realm, app.getRequestHandler()));
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  server.listen(Number(host.split(":")[1]), "127.0.0.1");
}
