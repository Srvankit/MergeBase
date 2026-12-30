const e = process.env;
const site = /^https:\/\/[a-z0-9][a-z0-9-]{0,61}[a-z0-9]\.netlify\.app$/;
if (
  e.CONTEXT !== "production" ||
  e.MB_DEPLOYMENT_MODE !== "managed-staging" ||
  e.MB_STAGE !== "staging" ||
  e.MB_FINANCE_MODE !== "simulation" ||
  !["participant", "staff"].includes(e.MB_FRONTEND_REALM) ||
  e.SITE_ID !== e.MB_SITE_ID ||
  !e.SITE_ID ||
  e.URL !==
    (e.MB_FRONTEND_REALM === "participant"
      ? e.NEXT_PUBLIC_MB_APP
      : e.NEXT_PUBLIC_MB_STAFF) ||
  Object.keys(e).some(
    (k) =>
      k.startsWith("MB_") &&
      ![
        "MB_STAGE",
        "MB_DEPLOYMENT_MODE",
        "MB_FINANCE_MODE",
        "MB_FRONTEND_REALM",
        "MB_SITE_ID",
        "MB_BOUNDED_BUILD",
      ].includes(k),
  ) ||
  Object.keys(e).some((k) =>
    /^(DATABASE_URL|PGPASSWORD|GITHUB_TOKEN|GH_TOKEN|NETLIFY_AUTH_TOKEN)$/i.test(
      k,
    ),
  ) ||
  e.NEXT_PUBLIC_MB_APP === e.NEXT_PUBLIC_MB_STAFF ||
  [e.NEXT_PUBLIC_MB_APP, e.NEXT_PUBLIC_MB_STAFF].some(
    (x) => !site.test(x) || x.includes("--"),
  ) ||
  Object.keys(e).some(
    (k) =>
      k.startsWith("NEXT_PUBLIC_") &&
      !["NEXT_PUBLIC_MB_APP", "NEXT_PUBLIC_MB_STAFF"].includes(k),
  )
)
  throw Error("Managed build identity rejected");
