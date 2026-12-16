"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  ShieldCheck,
  ArrowUpRight,
  LockKeyhole,
  ChevronRight,
  ScanLine,
} from "lucide-react";
import {
  Application,
  type NavigationItem,
} from "@/components/layout/application";
import { Logo } from "@/components/shared/logo";
import { Dialog } from "@/components/ui/interactive";
import { Bar } from "../hunter/visuals";
import {
  areas,
  type Access,
  type Area,
  type Report,
  type AdminService,
  type RecordView,
} from "@/services/contracts/admin";
import { createAdmin } from "@/services/providers/mock-admin";
import { reasons } from "./controls";
import "../hunter/hunter.css";
import "./console.css";
const dev = process.env.NODE_ENV === "development";
const url = (a: Area) => (a === "dashboard" ? "/admin" : "/admin/" + a);
const go = (href: string) => location.assign(href);
const icons: NavigationItem["icon"][] = [
  "overview",
  "settings",
  "team",
  "work",
  "earnings",
  "submissions",
  "reputation",
  "settlements",
  "earnings",
  "refund",
  "history",
  "reports",
  "chart",
  "dispute",
  "claims",
  "dispute",
  "consent",
  "history",
  "reports",
  "settings",
  "chart",
  "queues",
];
function Mark() {
  return (
    <svg className="ops-mark" viewBox="0 0 320 160" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={"translate(0 " + i * 14 + ")"}>
          <path
            d="M32 52 160 2 288 52 160 102Z"
            fill="var(--surface)"
            stroke="currentColor"
            opacity={1 - i * 0.1}
          />
          <path
            d="M32 52 160 102 288 52"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </g>
      ))}
      <path
        d="M160 26v108 M72 70l88 37 88-37"
        fill="none"
        stroke="currentColor"
        strokeDasharray="4 5"
      />
      <circle cx="160" cy="106" r="7" fill="currentColor" />
    </svg>
  );
}
function Gate({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="ops ops-gate">
      <div className="ops-panel stack">
        <Logo />
        <Mark />
        <small>Administration / Fictional environment</small>
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}
type View = {
  service: AdminService;
  access: Access | null;
  result?: Report;
  error?: string;
};
export function Console({ path }: { path: string[] }) {
  const [v, set] = useState<View>(),
    [notice, say] = useState("");
  const area = (path[0] ?? "dashboard") as Area,
    id = path[1],
    entry = path[0] === "sign-in",
    mfa = path[0] === "mfa";
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      try {
        const service = createAdmin(localStorage, dev),
          current = service.session(),
          access =
            current && current.expires <= Date.now()
              ? { ...current, expires: 0 }
              : current;
        if (access && access.expires > Date.now())
          timer = window.setTimeout(refresh, access.expires - Date.now() + 1);
        try {
          if (path.length > 2 || id === "" || !Object.hasOwn(areas, area))
            throw Error("Route unavailable");
          set({ service, access, result: service.read(area, id) });
        } catch (e) {
          set({
            service,
            access,
            error: e instanceof Error ? e.message : "Reload required",
          });
        }
      } catch {
        say("Browser storage unavailable. Enable storage and reload.");
      }
    }
    refresh();
    const invalidate = () => location.reload();
    window.addEventListener("storage", invalidate);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", invalidate);
    };
  }, [area, id, path]);
  const signin = (
    <Link className="action" data-look="primary" href="/admin/sign-in">
      Administrative sign-in
    </Link>
  );
  if (!dev)
    return (
      <Gate title="Access restricted">
        Administrative simulation is disabled in production.
      </Gate>
    );
  if (!v)
    return (
      <div role="status" className="wrap py-8">
        {notice || "Checking access…"}
      </div>
    );
  const { access: a, service, result: r } = v;
  if (entry && path.length === 1)
    return (
      <Gate title="Operator access">
        <p>Select a fictional grant. No credentials are collected.</p>
        {service.operators.map((o) => (
          <button
            key={o.id}
            className="action"
            data-look="outline"
            onClick={() => {
              service.begin(o.id);
              go("/admin/mfa");
            }}
          >
            {o.label}
            <ChevronRight />
          </button>
        ))}
      </Gate>
    );
  if (notice && !r) return <Gate title={notice}>{signin}</Gate>;
  if (!a || !a.expires)
    return (
      <Gate title={a ? "Session expired" : "Access restricted"}>
        An independent operator session and simulated MFA are required.{signin}
      </Gate>
    );
  if (a.phase === "challenge")
    return (
      <Gate title="Simulated MFA">
        <div className="row">
          <ScanLine />
          {a.operator.label} · two-minute challenge
        </div>
        {(["pass", "fail", "expire", "cancel"] as const).map((x, i) => (
          <button
            key={x}
            className="action"
            data-look={i ? "outline" : "primary"}
            onClick={() => {
              try {
                service.challenge(x);
                go(x === "pass" ? "/admin" : "/admin/sign-in");
              } catch (e) {
                say((e as Error).message);
              }
            }}
          >
            {
              [
                "Verify simulation",
                "Simulate failure",
                "Expire challenge",
                "Cancel",
              ][i]
            }
          </button>
        ))}
      </Gate>
    );
  if (!r || mfa)
    return (
      <Gate title={v.error ?? "Access restricted"}>
        <Link href="/admin">Return to overview</Link>
        {signin}
      </Gate>
    );
  const navigation = a.routes.map((k) => ({
    label: areas[k],
    icon:
      k === "notifications"
        ? ("queues" as const)
        : icons[Object.keys(areas).indexOf(k)]!,
    href: url(k),
    active: area === k,
  }));
  const logout = () => {
    service.exit();
    go("/admin/sign-in");
  };
  return (
    <div className="hunter ops">
      <Application
        navigation={navigation}
        commands={navigation.map((n) => ({
          label: n.label,
          run: () => go(n.href),
        }))}
        trail={["Administration", areas[area]]}
        identity={a.operator.label}
        account={[{ label: "End session", run: logout }]}
        notifications={
          <div className="stack">
            {r.alerts.map((s, i) => (
              <p key={i}>{s}</p>
            ))}
            <Link href="/admin/notifications">Notification preview</Link>
          </div>
        }
      >
        <div className="board stack">
          <div className="between">
            <small className="row">
              <ShieldCheck size={16} /> {a.operator.label} / MFA · simulated
            </small>
            <button className="action" data-look="outline" onClick={logout}>
              End session
            </button>
          </div>
          <div className="between">
            <h1>{area === "dashboard" ? "Operations centre" : areas[area]}</h1>
            <small>Local snapshot / fictional data</small>
          </div>
          {notice && <p role="status">{notice}</p>}
          {!id && (area === "dashboard" || area === "analytics") && (
            <>
              <p className="text-secondary-text text-sm">
                Contributions count current claims. Winner examples and
                historical financial records have separate histories. Catalog
                labels do not establish provider verification.
              </p>
              <Overview result={r} access={a} />
            </>
          )}
          {area === "dashboard" ? <h2>Review stream</h2> : null}
          {id ? (
            <Detail
              key={r.stamp}
              item={r.rows[0]!}
              area={area}
              onConfirm={(reason) => {
                try {
                  service.confirm(area, id, r.stamp, reason, true);
                  set({ ...v, result: service.read(area, id) });
                  say("Simulation recorded · no execution");
                } catch (e) {
                  set({
                    service,
                    access: service.session(),
                    error: (e as Error).message,
                  });
                }
              }}
            />
          ) : (
            <Queue rows={r.rows} area={area} />
          )}
        </div>
      </Application>
    </div>
  );
}
function Overview({ result: r, access }: { result: Report; access: Access }) {
  const all = Object.entries(r.metrics);
  if (!all.length) return null;
  const max = Math.max(...Object.values(r.metrics), 1);
  return (
    <div className="ops-grid">
      <section className="ops-panel ops-hero">
        <div>
          <small>Inventory / {access.operator.id}</small>
          <strong>{all[0]![1]}</strong>
          <h2>{all[0]![0]}</h2>
        </div>
        <Mark />
      </section>
      <section className="ops-panel stack">
        <small>Quick access</small>
        {access.routes
          .filter(
            (a) =>
              !["dashboard", "system", "analytics", "notifications"].includes(
                a,
              ),
          )
          .slice(0, 4)
          .map((a) => (
            <a className="between" key={a} href={url(a)}>
              {areas[a]}
              <ArrowUpRight size={16} />
            </a>
          ))}
      </section>
      <section className="ops-panel ops-bars stack">
        <h2>Operational counts</h2>
        {all
          .slice()
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([k, n]) => (
            <Bar key={k} label={k} ratio={n / max} value={String(n)} />
          ))}
        <small>Counts · scale 0–{max} · overlapping scopes</small>
      </section>
      <section className="ops-panel ops-kpis">
        {all.slice(1).map(([k, n], i) => (
          <div key={k} style={{ animationDelay: i * 22 + "ms" }}>
            <b>{n}</b>
            <p>{k}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
function Queue({ rows, area }: { rows: RecordView[]; area: Area }) {
  const [q, search] = useState(""),
    [status, filter] = useState(""),
    [page, paginate] = useState(0),
    [days, period] = useState(0),
    [sort, order] = useState("");
  const dated = (r: RecordView) =>
    Date.parse(String(r.fields.At).replace(" UTC", "Z").replace(" ", "T"));
  const newest = Math.max(...rows.map(dated).filter(Number.isFinite));
  const matches = rows.filter(
    (r) =>
      (!days || dated(r) > newest - days * 86400000) &&
      (!status || r.status === status) &&
      [r.title, r.id, ...Object.values(r.fields)]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  if (sort)
    matches.sort(
      (a, b) => a.title.localeCompare(b.title) * (sort === "asc" ? 1 : -1),
    );
  return (
    <section className="ops-panel stack">
      {area !== "dashboard" && (
        <div className="ops-tools">
          <input
            className="field"
            aria-label="Search records"
            placeholder="Search records or references"
            value={q}
            onChange={(e) => {
              search(e.target.value);
              paginate(0);
            }}
          />
          <select
            className="field"
            aria-label="Status"
            value={status}
            onChange={(e) => {
              filter(e.target.value);
              paginate(0);
            }}
          >
            <option value="">All states</option>
            {[...new Set(rows.map((r) => r.status))].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            className="field"
            aria-label="Order"
            onChange={(e) => {
              order(e.target.value);
              paginate(0);
            }}
          >
            <option value="">Source order</option>
            <option value="asc">Title A–Z</option>
            <option value="desc">Title Z–A</option>
          </select>
          {area === "transactions" && (
            <select
              aria-label="Transaction period"
              className="field"
              value={days}
              onChange={(e) => {
                period(Number(e.target.value));
                paginate(0);
              }}
            >
              <option value={0}>All dates</option>
              {[7, 30, 90].map((d) => (
                <option key={d} value={d}>
                  {d} days to latest record
                </option>
              ))}
            </select>
          )}
        </div>
      )}
      {!matches.length ? (
        <div className="stack">
          <Mark />
          <h2>No matching records</h2>
        </div>
      ) : (
        <>
          <small role="status">
            {matches.length} records / Page {page + 1}
          </small>
          {matches.slice(page * 10, page * 10 + 10).map((r) => (
            <a
              key={r.id}
              className="ops-line"
              href={
                (area === "dashboard" ? "/admin/dashboard" : url(area)) +
                "/" +
                encodeURIComponent(r.id)
              }
            >
              <span>
                <b>{r.title}</b>
                <small>{r.id}</small>
              </span>
              <span>
                {Object.entries(r.fields)
                  .slice(0, 2)
                  .map(([k, v]) => (
                    <span key={k}>
                      {k} · {v}
                      <br />
                    </span>
                  ))}
              </span>
              <span className="ops-tag">{r.status}</span>
              <ChevronRight size={16} />
            </a>
          ))}
          {matches.length > 10 && (
            <div className="between">
              <button
                className="action"
                disabled={!page}
                onClick={() => paginate(page - 1)}
              >
                Previous
              </button>
              <button
                className="action"
                disabled={(page + 1) * 10 >= matches.length}
                onClick={() => paginate(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
function Detail({
  item,
  area,
  onConfirm,
}: {
  item: RecordView;
  area: Area;
  onConfirm: (reason: string) => void;
}) {
  const [reason, pick] = useState("");
  return (
    <section className="ops-panel stack">
      <a href={url(area)}>← All records</a>
      <div className="between">
        <h2>{item.title}</h2>
        <span className="ops-tag">{item.status}</span>
      </div>
      <small>{item.id}</small>
      {item.action ? (
        <Dialog
          title={item.action}
          trigger={
            <button className="action" data-look="primary">
              {item.action}
            </button>
          }
        >
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              onConfirm(reason);
            }}
          >
            <p>
              {item.id} · {item.fields.Reward} · Simulation only. No execution
              or restriction.
            </p>
            <label>
              Review reason
              <select
                required
                className="field"
                value={reason}
                onChange={(e) => pick(e.target.value)}
              >
                <option value="">Choose reason</option>
                {reasons.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              <input required type="checkbox" /> I confirm this simulated
              operation
            </label>
            <button className="action" data-look="primary">
              Confirm simulation
            </button>
          </form>
        </Dialog>
      ) : (
        <p className="row">
          <LockKeyhole size={16} />
          Read only · changes restricted
        </p>
      )}
      <dl>
        {Object.entries(item.fields).map(([k, v]) => (
          <div className="ops-fact" key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
