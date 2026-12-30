import { createServer, request } from "node:https";
import { X509Certificate } from "node:crypto";
import { readFileSync } from "node:fs";
import { boundary } from "./boundary.mjs";
import { material, localTLS } from "./tls.mjs";

export function deployment(env, build) {
  const { MB_STAGE: stage, MB_REALM: realm, MB_DOMAIN: domain } = env;
  if (
    env.MB_DEPLOYMENT_MODE !== undefined ||
    !["staging", "production"].includes(stage) ||
    !["participant", "staff"].includes(realm) ||
    !/^(?:[a-z0-9][a-z0-9-]{0,60}[a-z0-9]\.)+[a-z]{2,24}$/.test(domain ?? "") ||
    /(?:^|\.)(localhost|local|test|invalid)$/.test(domain) ||
    env.MB_RELEASE_AUTHORIZATION !== stage + ":" + domain ||
    env.MB_FINANCE_MODE !== "simulation" ||
    env.NODE_ENV !== "production" ||
    env.NODE_TLS_REJECT_UNAUTHORIZED === "0" ||
    Object.keys(env).some(
      (k) =>
        /^NEXT_PUBLIC_/.test(k) &&
        !["NEXT_PUBLIC_MB_APP", "NEXT_PUBLIC_MB_STAFF"].includes(k),
    ) ||
    ["APP", "STAFF"].some((k) => {
      const name = "NEXT_PUBLIC_MB_" + k;
      return (
        build[name] !== "https://" + k.toLowerCase() + "." + domain ||
        env[name] !== build[name]
      );
    })
  )
    throw Error("Invalid deployment or artifact binding");
  return {
    host: (realm === "staff" ? "staff" : "app") + "." + domain,
    realm,
    upstream: "api." + stage + ".internal",
  };
}
export async function serve() {
  const config = deployment(
    process.env,
    JSON.parse(readFileSync(".next/required-server-files.json", "utf8")).config
      .env,
  );
  const tls = localTLS(config.host);
  const ca = material("MB_UPSTREAM_CA");
  const root = new X509Certificate(ca);
  if (
    !root.ca ||
    Date.now() < root.validFromDate.getTime() ||
    Date.now() >= root.validToDate.getTime()
  )
    throw Error("Invalid upstream CA");
  const { default: next } = await import("next");
  const app = next({ dev: false });
  await app.prepare();
  const server = createServer(
    tls,
    boundary(config.realm, app.getRequestHandler(), undefined, {
      host: config.host,
      request: (options, reply) =>
        request(
          {
            ...options,
            hostname: config.upstream,
            servername: config.upstream,
            port: 8443,
            ca,
            rejectUnauthorized: true,
            minVersion: "TLSv1.2",
          },
          reply,
        ),
    }),
  );
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  server.listen(8443, "0.0.0.0");
}
