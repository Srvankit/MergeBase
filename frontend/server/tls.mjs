import { readFileSync, realpathSync } from "node:fs";
import { relative, isAbsolute, sep, resolve } from "node:path";
import { X509Certificate, createPrivateKey } from "node:crypto";
export function material(name) {
  const file = process.env[name];
  if (!file || !isAbsolute(file))
    throw Error("Supply an external absolute path for " + name);
  const path = realpathSync(file);
  const rel = relative(
    realpathSync(resolve(import.meta.dirname, "../..")),
    path,
  );
  if (!rel.startsWith(".." + sep) && !isAbsolute(rel))
    throw Error("Keep TLS material outside the checkout");
  return readFileSync(path);
}
export function localTLS(host) {
  const cert = material("MB_TLS_CERT"),
    key = material("MB_TLS_KEY");
  const leaf = new X509Certificate(cert);
  if (
    !leaf.checkPrivateKey(createPrivateKey(key)) ||
    !(host
      ? leaf.checkHost(host, { subject: "never", wildcards: false })
      : leaf.checkHost("localhost", { subject: "never" }) &&
        leaf.checkIP("127.0.0.1")) ||
    Date.now() < leaf.validFromDate.getTime() ||
    Date.now() >= leaf.validToDate.getTime()
  )
    throw Error("Invalid local TLS identity, validity or SAN coverage");
  return { cert, key, minVersion: "TLSv1.2" };
}
