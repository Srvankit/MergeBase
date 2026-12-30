import { createHash, createPrivateKey, randomBytes, sign } from "node:crypto";
import { request } from "node:https";
import { Readable, Writable } from "node:stream";
import { boundary, inbound } from "./boundary.mjs";

export function config(env, app, staff) {
  const realm = env.MB_FRONTEND_REALM,
    site = env.MB_SITE_ID,
    version = env.MB_KEY_VERSION,
    api = env.MB_API_ORIGIN;
  if (
    env.MB_DEPLOYMENT_MODE !== "managed-staging" ||
    env.MB_STAGE !== "staging" ||
    env.MB_FINANCE_MODE !== "simulation" ||
    env.NODE_ENV !== "production" ||
    env.NODE_TLS_REJECT_UNAUTHORIZED === "0" ||
    (env.CONTEXT && env.CONTEXT !== "production") ||
    !["participant", "staff"].includes(realm) ||
    app === staff ||
    app !== env.MB_PARTICIPANT_ORIGIN ||
    staff !== env.MB_STAFF_ORIGIN ||
    ![app, staff].every(
      (x) =>
        /^https:\/\/[a-z0-9][a-z0-9-]{0,61}[a-z0-9]\.netlify\.app$/.test(
          x ?? "",
        ) && !x.includes("--"),
    ) ||
    !/^https:\/\/[a-z0-9][a-z0-9-]{0,61}[a-z0-9]\.onrender\.com$/.test(
      api ?? "",
    ) ||
    !/^[a-z0-9][a-z0-9-]{0,63}$/.test(site ?? "") ||
    !/^[a-z0-9][a-z0-9-]{0,31}$/.test(version ?? "") ||
    Object.keys(env).some(
      (k) =>
        k.startsWith("NEXT_PUBLIC_") &&
        !["NEXT_PUBLIC_MB_APP", "NEXT_PUBLIC_MB_STAFF"].includes(k),
    )
  )
    throw Error("Invalid managed deployment");
  const key = createPrivateKey({
    key: Buffer.from(env.MB_SIGNING_KEY, "base64"),
    format: "der",
    type: "pkcs8",
  });
  if (key.asymmetricKeyType !== "ed25519") throw Error("Invalid signing key");
  return {
    realm,
    site,
    version,
    api,
    key,
    host: new URL(realm === "participant" ? app : staff).host,
  };
}

export function envelope(c, method, path, h, body) {
  const timestamp = String(Math.floor(Date.now() / 1000)),
    nonce = randomBytes(32).toString("base64url");
  const fields = [
    "MB1",
    "staging",
    c.api,
    c.site,
    c.realm,
    c.version,
    timestamp,
    nonce,
    method,
    path,
    createHash("sha256").update(body).digest("hex"),
    ...[...inbound, "sec-fetch-site", "cookie"].map((k) => h[k]),
  ];
  const bytes = Buffer.concat(
    fields.flatMap((v) => {
      const b = Buffer.from(v ?? "");
      const n = Buffer.alloc(4);
      n.writeUInt32BE(v === undefined ? 0xffffffff : b.length);
      return [n, b];
    }),
  );
  return [
    c.site,
    c.realm,
    c.version,
    timestamp,
    nonce,
    sign(null, bytes, c.key).toString("base64url"),
  ].join(".");
}
function forward(c, options, reply) {
  const { headers, method, path, signal } = options;
  const upstream = request(
    c.api,
    {
      method,
      path,
      signal,
      headers: { ...headers, host: new URL(c.api).host },
    },
    reply,
  );
  const end = upstream.end.bind(upstream);
  upstream.end = (body) => {
    upstream.setHeader(
      "x-mb-envelope",
      envelope(c, method, path, headers, body),
    );
    return end(body);
  };
  return upstream;
}
export function handle(req, c, send = forward) {
  const url = new URL(req.url);
  const path = url.pathname + url.search;
  const headers = Object.fromEntries(req.headers);
  const fail = (status) =>
    new Response(null, { status, headers: { "cache-control": "no-store" } });
  if (
    url.origin !== "https://" + c.host ||
    headers.host !== c.host ||
    c.realm === "staff"
  )
    return fail(403);
  const names = url.search
    .slice(1)
    .split("&")
    .map((p) => decodeURIComponent(p.replaceAll("+", " ").split("=")[0]));
  const cookies = (headers.cookie ?? "")
    .split(/;\s*/)
    .map((p) => p.split("=")[0]);
  if (
    new Set(names).size !== names.length ||
    new Set(cookies).size !== cookies.length ||
    /[^\x21-\x7e]|#/.test(path) ||
    /%(?![\da-f]{2})/i.test(path) ||
    /[\x00-\x1f\x7f]/.test(decodeURIComponent(path)) ||
    [...inbound.filter((k) => k !== "accept"), "cookie", "sec-fetch-site"].some(
      (k) => headers[k]?.includes(","),
    )
  )
    return fail(400);
  const input = Object.assign(
    Readable.from(req.body ?? [], { objectMode: false }),
    {
      method: req.method,
      url: path,
      headers,
      headersDistinct: Object.fromEntries(
        Object.entries(headers).map(([k, v]) => [k, [v]]),
      ),
    },
  );
  return new Promise((resolve) => {
    let status = 502,
      out = new Headers();
    const chunks = [];
    const output = Object.assign(
      new Writable({
        write(chunk, enc, done) {
          chunks.push(chunk);
          done();
        },
      }),
      {
        writeHead(code, values) {
          status = code;
          for (const [k, v] of Object.entries(values))
            for (const value of [].concat(v)) out.append(k, value);
          this.headersSent = true;
        },
      },
    );
    output.once("finish", () =>
      resolve(
        new Response(
          [204, 205, 304].includes(status) ? null : Buffer.concat(chunks),
          { status, headers: out },
        ),
      ),
    );
    output.once("close", () => {
      input.destroy();
      resolve(fail(502));
    });
    boundary(c.realm, () => output.destroy(), undefined, {
      host: c.host,
      request: (opts, reply) => send(c, opts, reply),
    })(input, output).catch(() => output.destroy());
  });
}
