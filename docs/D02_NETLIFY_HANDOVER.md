# D02 · Netlify manual rehearsal

Historical qualification notes. The [manual deployment master guide](MANUAL_DEPLOYMENT_MASTER_GUIDE.md) governs all future operations.

## Authorized local work

Use Windows Node 24.14.1, pnpm 11.25.0, Next 16.5.1 from the frozen frontend lockfile, netlify-cli 27.33.0 and @netlify/plugin-nextjs 5.16.14. The latter is the Netlify OpenNext adapter. No separate OpenNext install. Run from repository root. In an empty temporary directory outside the repository with a clean profile and no account, npm or application credentials, install only the two provider tools. Keep the generated package-lock.json for npm ci on repeats.

```powershell
$tools = Join-Path $env:TEMP ("mergebase-tools-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $tools
npm.cmd install --prefix $tools --save-exact --ignore-scripts --no-fund --no-audit netlify-cli@27.33.0 @netlify/plugin-nextjs@5.16.14
$pnpm = "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.cjs"
$store = "$env:LOCALAPPDATA/pnpm/store"
node scripts/d02-build.mjs $tools $pnpm $store participant
if ($LASTEXITCODE) { throw 'Participant qualification failed' }
node scripts/d02-build.mjs $tools $pnpm $store staff
if ($LASTEXITCODE) { throw 'Staff qualification failed' }
node --test frontend/tests/d14-isolation.mjs
```

The script copies only reviewed inputs from frontend into a fresh site folder. Synthetic names and site IDs identify offline rehearsals only. Never upload these artifacts. For an approved future candidate pass assigned origins and IDs through the external fifth JSON argument and set D02_APPROVED_SHA as specified in the master guide. Require a clean approved source commit, review source hashes and rebuild for each site independently. Retain inventory.json outside the publish tree. Verify its logged digest with Get-FileHash and recalculate every listed file before handoff. Any drift, unexpected path, tool version, secret marker, script failure or missing handler blocks upload. Review logs in the isolated directory. Do not publish the inventory, cache, logs or build home.

The child environment is allowlisted with a fresh home, temporary directory, bounded Next workers and heap. No .env files, CLI account, project links or signing material. pnpm verifies the frozen lockfile and can fetch public registry metadata. A temporary hoisted layout avoids a Windows symlink requirement. The CLI runs build --offline --context production. Production is the provider deploy context for staging, never permission for real transactions. frontend/netlify.toml selects the adapter, .next publish root and no-store API headers. Complete adapter output is required in addition to .next.

## Future operator only · withheld

1. Reconfirm credit-based Free, hard cap and no paid upgrade. Use two private sites owned by the authorized tester, with no repository links, collaborators, automatic builds, integrations, agents, preview branches, dependency updates, build hooks or deploy hooks. Disable automatic publishing paths. Verify visibility before placing any application data there. Free private visibility restricts the deployed website to the team owner through Netlify login. Repository privacy and dashboard access alone do not prove this. Test unauthenticated denial on HTML, assets, Function URLs, API, default domain, immutable aliases and old deploys. Do not invite users by making the site public.
2. Bind the exact HTTPS participant and staff site URLs to NEXT_PUBLIC_MB_APP and NEXT_PUBLIC_MB_STAFF at build time. Set the corresponding SITE_ID, URL, MB_SITE_ID, MB_FRONTEND_REALM, MB_STAGE=staging, MB_DEPLOYMENT_MODE=managed-staging and MB_FINANCE_MODE=simulation. Separate site directories, no shared cache. No manual .next drag-and-drop. Preserve both server and browser manifests, dynamic routes, redirects and protected cache policy.
3. For an authorized synthetic hosted rehearsal only, use a fresh verified CLI identity in a separate uploader after scanning. From each prepared site directory, the command form is `netlify deploy --no-build --prod --site <exact-site-id>` using the pinned executable. This publishes to the site's primary URL. Never run it during D02. Do not use a draft, --remote, --trigger or --skip-functions-cache. Even --no-build can bundle edge and server functions. Require signing-key-free packaging logs, unchanged approved artifact contents and independent verification of actual uploaded files.
4. Server-only configuration requires MB_PARTICIPANT_ORIGIN and MB_STAFF_ORIGIN equal to the corresponding public build values, MB_API_ORIGIN the exact Render HTTPS destination, MB_FRONTEND_REALM and MB_SITE_ID for this site, MB_KEY_VERSION a fresh lowercase identifier, MB_SIGNING_KEY the site's independent PKCS8 Ed25519 private DER in standard Base64, plus managed mode, stage and finance variables above. Keep these out of the opposite site. Use Node 24 runtime, production context. Reject missing or mismatched configuration. No DB, GitHub or financial secret belongs in either site.
5. Do not put keys in shared build variables. CLI deploy-specific --secret-env is documented for runtime only, but a literal key on a command line risks process and history disclosure. Do not use that syntax for real secrets. Require evidence that deploy-scoped secret delivery is available on Free, avoids argv, logging, local bundler access, preview inheritance and hosted rebuilds. Test only with a disposable non-authoritative canary after separate authorization. Verify whether new deploys are required. An existing deploy must never be assumed to receive a later settings change. Stop if secure injection cannot be demonstrated.
6. For future keys use an approved secure Ed25519 generator, protected private-key custody and matching X509 SPKI public DER pin at the backend. Add an unused version at the verifier first. Stage a newly qualified artifact and runtime credential, switch, drain, remove old pins and prove old aliases cannot sign. Revoke immediately on compromise. Roll back by deploying reviewed prior code with new current credentials. Never restore a deploy snapshot containing revoked credentials. Fence backend ingress and disable both sites on failure.
7. Verify participant OAuth redirects through the private access gate, secure host-only cookies, multiple Set-Cookie values, CSRF and direct endpoint denial. Reject ambiguous paths, duplicate headers, alias origins and public cache hits. Keep staff denied pending independent authority. Inspect logs without exporting credentials. Monitor both sites against the same 300 monthly credits. Stop before exhaustion and never enable paid fallback.

[CLI build](https://cli.netlify.com/commands/build/) · [CLI deploy](https://cli.netlify.com/commands/deploy/) · [Next adapter](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) · [Function variables](https://docs.netlify.com/build/functions/environment-variables/) · [Project visibility](https://docs.netlify.com/manage/security/secure-access-to-sites/project-visibility/) · [Free credit cap](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)

## Local evidence and provider limits

The pinned CLI's deploy implementation reads the functions environment via getEnvelopeEnv even on the no-build path. The inspected normalizer consumes the Lambda runtime setting. This observation does not demonstrate leakage of a site key, but precludes assuming a credential-free uploader with a site key already configured. The command can also bundle edge functions and invoke function packaging. The deploy-specific secret parser accepts KEY=VALUE through arguments. Do not use a plaintext signing key in arguments. Nothing was uploaded or authenticated. Neither project-scoped build secrets nor a plaintext CLI handoff is approved.

Run the checker with the parent of each site directory and its build-emitted SHA-256. Use a trusted digest from the separate build record. The checker rehashes both output trees, rejects extra or changed files, checks build logs and decompresses the handler ZIP for marker and route checks. Never modify a candidate after verification.

`powershell -NoProfile -File scripts/d02-inspect.ps1 -Build <isolated-build-directory> -InventorySHA256 <recorded-digest>`

| Synthetic realm | inventory.json SHA-256 |
| --- | --- |
| participant | 3608463d3e30f8d0803523e8131f20185b1970aad5c305effd2a7071d9c4d5c3 |
| staff | 67dc44781b54c55d0bdc540a727d3b5949c76314dca75de775356fca819f098f |

These are local evidence from uncommitted inputs based on dcc9139, including source hashes inside each inventory. The guard was subsequently formatted. These checksums do not designate a release revision. Both produced 22 static pages and 1,764 ZIP entries including the API handler, with an independent temporary profile per build. First install needed registry metadata. Initial adapter execution hit Windows EPERM on symlinks. A transient pnpm-workspace.yaml selecting a verified hoisted layout resolved it without machine changes. Check the temporary tooling lock digest, transitive dependency advisories and current provider support before another rehearsal. The temporary tooling install emitted deprecation warnings. No application dependency changed.

## Fallback assessment

If safe secret delivery, private ingress or quota enforcement fails, reject this Netlify route. Cloudflare Workers offers [runtime secrets](https://developers.cloudflare.com/workers/configuration/secrets/) and [Access on workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/). Require two independent Workers, deny unauthenticated version and preview URLs, and test the owner-only access policy before uploading application code. Review the [Next integration](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) against the exact Next version. The current Node stream, TLS and Ed25519 boundary requires workerd interoperability proof or reviewed adaptation. The [Free runtime](https://developers.cloudflare.com/workers/platform/limits/) has 10 ms CPU per HTTP request and 128 MB memory. Validate real bundle size, SSR, cold starts, header normalization and cost. No fallback activation, adapter installation or authentication changes are authorized by this assessment.
