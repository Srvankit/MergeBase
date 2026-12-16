import {
  AdminError,
  areas,
  type Area,
  type Access,
  type AdminService,
} from "../contracts/admin.ts";
import { operators, specimen } from "../../mocks/admin.ts";
import {
  authority,
  deny,
  evidence,
  history,
  key,
  reasons,
  version,
  type EventRow,
} from "../../features/admin/controls.ts";
import { storageKey } from "./mock-workflows.ts";
import { sessionKey, profileKey } from "./mock-identity.ts";
import { report } from "./admin-report.ts";
export const adminKey = "mergebase.operator.v1";
type DB = Pick<Storage, "getItem" | "setItem">;
export function createAdmin(db: DB, dev = false, now = Date.now): AdminService {
  dev = dev && process.env.NODE_ENV !== "production";
  let binding = dev ? db.getItem(adminKey) : null,
    seen = "",
    serial = 0,
    scope = "";
  const snapshot = () =>
    JSON.stringify(
      [
        adminKey,
        key,
        storageKey,
        sessionKey,
        ...(["ada", "lin", "restricted", "studio"] as const).map(profileKey),
      ].map((k) => db.getItem(k)),
    );
  const save = (id: string, phase: string) => {
    seen = "";
    const next = JSON.stringify({
      id,
      phase,
      at: now(),
      nonce: crypto.randomUUID(),
    });
    db.setItem(adminKey, next);
    if (db.getItem(adminKey) !== next) deny("Session storage unavailable");
    binding = next;
  };
  function session(): Access | null {
    if (!dev) return null;
    try {
      const raw = db.getItem(adminKey);
      if (!raw || raw !== binding || raw.length > 400) return null;
      const { id, phase, at, nonce } = JSON.parse(raw),
        operator = operators.find((o) => o.id === id);
      if (
        !operator ||
        !Number.isSafeInteger(at) ||
        at > now() ||
        typeof nonce !== "string" ||
        !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
          nonce,
        ) ||
        at < 0 ||
        !["challenge", "verified"].includes(phase)
      )
        return null;
      return {
        operator,
        phase,
        expires: at + (phase === "challenge" ? 120000 : 900000),
        routes:
          phase === "verified"
            ? authority(id)!.rights.filter((k): k is Area =>
                Object.hasOwn(areas, k),
              )
            : [],
      };
    } catch {
      return null;
    }
  }
  function access(area: Area) {
    const a = session();
    if (!a || a.expires <= now() || a.phase !== "verified")
      return deny("Session or MFA expired");
    if (!a.routes.includes(area)) return deny();
    return a.operator.id;
  }
  return {
    operators: dev ? operators : [],
    session,
    begin(id) {
      if (!dev || !authority(id)) deny();
      save(id, "challenge");
    },
    challenge(result) {
      const a = session();
      if (!a || a.phase !== "challenge" || a.expires <= now())
        return deny("Challenge expired");
      if (result !== "pass") {
        save("", "out");
        if (result !== "cancel")
          deny(result === "expire" ? "Challenge expired" : "Challenge failed");
        return;
      }
      save(a.operator.id, "verified");
    },
    exit() {
      if (dev && binding === db.getItem(adminKey)) save("", "out");
    },
    read(area, id) {
      const actor = access(area),
        before = snapshot(),
        log = history(db),
        { t, metrics } = report(db, actor, log, dev);
      if (id !== undefined && (!id || typeof id !== "string"))
        deny("Record unavailable");
      const rows = id ? t[area].filter((r) => r.id === id) : t[area];
      if (id && rows.length !== 1) deny("Record unavailable");
      for (const r of rows)
        if (r.action && !authority(actor)!.rights.includes(r.action))
          delete r.action;
      if (snapshot() !== before || access(area) !== actor)
        deny("Reload required");
      seen = before;
      scope = JSON.stringify([area, id]);
      return {
        metrics,
        rows,
        alerts: t.notifications.slice(0, 3).map((r) => r.title),
        stamp: String(++serial),
      };
    },
    confirm(area, target, stamp, reason, confirmed) {
      const actor = access(area);
      if (
        !seen ||
        seen !== snapshot() ||
        stamp !== String(serial) ||
        scope !== JSON.stringify([area, target])
      )
        deny("Stale operation · reload required");
      const log = history(db),
        r = report(db, actor, log, dev).t[area].find((x) => x.id === target);
      if (!r || log.length >= 1000)
        return deny("Record unavailable or history full");
      const action =
        r.action &&
        authority(actor)!.rights.includes(r.action) &&
        confirmed === true &&
        reasons.includes(reason)
          ? r.action
          : "Denied";
      const financial = action === "Authorize settlement";
      const e: EventRow = {
        id: "EV-" + (log.length + 1),
        actor,
        area,
        target,
        action,
        reason:
          action === "Denied" ? "Grant, state or confirmation missing" : reason,
        before: r.status,
        after: financial ? "authorized" : r.status,
        at: now(),
        policy: version,
        ...(financial
          ? { allocation: specimen.allocation, currency: "USD", evidence }
          : {}),
      };
      if (seen !== snapshot() || access(area) !== actor)
        deny("Stale operation");
      const raw = JSON.stringify([...log, e]);
      history({ getItem: () => raw });
      try {
        db.setItem(key, raw);
        if (db.getItem(key) !== raw) deny("Audit storage unavailable");
      } catch {
        throw new AdminError("Storage unavailable");
      }
      seen = "";
      if (action === "Denied") deny();
    },
  };
}
