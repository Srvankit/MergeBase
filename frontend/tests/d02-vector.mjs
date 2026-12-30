// One ephemeral test vector for the isolated ingress rehearsal. Emit public data only.
import { generateKeyPairSync } from "node:crypto";
import { envelope } from "../server/managed.mjs";
const participant = generateKeyPairSync("ed25519");
const staff = generateKeyPairSync("ed25519");
for (const pair of [participant, staff])
  console.log(
    pair.publicKey.export({ type: "spki", format: "der" }).toString("base64"),
  );
console.log(
  envelope(
    {
      site: "probe",
      realm: "participant",
      version: "v1",
      api: "https://api.invalid",
      key: participant.privateKey,
    },
    "POST",
    "/api/v1/session/end",
    {
      "content-type": "application/json",
      "x-csrf-token": "test",
      origin: "https://participant.invalid",
      cookie: "__Host-mb=test",
    },
    Buffer.from("{}"),
  ),
);
