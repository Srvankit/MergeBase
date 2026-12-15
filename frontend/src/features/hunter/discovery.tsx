import { useState } from "react";
import { ChevronLeft, ChevronRight, GitFork, ArrowUpRight } from "lucide-react";
import { AlertDialog } from "@/components/ui/interactive";
import type { Opportunity } from "@/services/contracts/marketplace";
import { detailPath } from "@/services/contracts/workflows";
import { formatMoney } from "@/lib/money";
import { type Props, Head, Empty } from "./common";
function Card({ o, reason }: { o: Opportunity; reason?: string }) {
  return (
    <a className="suggestion" href={detailPath(o)}>
      <div className="between">
        <small>
          <GitFork size={15} />
          {"repo" in o ? o.repo.fullName : o.track}
        </small>
        <ArrowUpRight size={16} />
      </div>
      <b>{o.title}</b>
      <div className="row">
        <span className="badge">
          {o.kind === "funded"
            ? formatMoney(o.bounty.reward) + " USD · " + o.availability
            : o.kind + " · unpaid"}
        </span>
        <small>{o.difficulty}</small>
      </div>
      <p>{reason ?? o.tech.join(" · ")}</p>
    </a>
  );
}
export function Recommendations({ data }: Props) {
  const list = data.recommendations,
    [i, set] = useState(0);
  function move(n: number) {
    set((i + n + list.length) % list.length);
  }
  return (
    <section
      className="pane"
      aria-label="Recommended opportunities"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <Head title="Picked for you">
        {!!list.length && (
          <div className="segments">
            <button
              aria-label="Previous recommendation"
              onClick={() => move(-1)}
            >
              <ChevronLeft size={16} />
            </button>
            <span aria-live="polite">
              {i + 1} / {list.length}
            </span>
            <button aria-label="Next recommendation" onClick={() => move(1)}>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </Head>
      <div key={i} className="deck">
        {list
          .map((_, n) => list[(i + n) % list.length]!)
          .slice(0, 3)
          .map(({ o, reason }) => (
            <Card key={o.id} o={o} reason={reason} />
          ))}
      </div>
      <small>
        Based on preferences and availability · eligibility checked separately
      </small>
    </section>
  );
}
export function Collection(props: Props) {
  const { data, service, run } = props;
  const [q, set] = useState(""),
    [kind, filter] = useState("");
  function list(recent: boolean) {
    const ids = recent ? data.library.recent : data.library.saved;
    const items = ids
      .map((id) => ({ id, o: data.catalog.find((o) => o.id === id) }))
      .filter(
        ({ o }) =>
          recent ||
          ((!kind || o?.kind === kind) &&
            (!q || o?.title.toLowerCase().includes(q.toLowerCase()))),
      );
    return items.length ? (
      items.map(({ id, o }) => (
        <div key={id} className="entry">
          {o ? <Card o={o} /> : <p>{id} · unavailable</p>}
          {!recent && (
            <button
              onClick={() => run(() => service.remove(id), "Bookmark removed")}
            >
              Remove bookmark
            </button>
          )}
        </div>
      ))
    ) : (
      <Empty>No matching opportunities.</Empty>
    );
  }
  return (
    <div className="bento">
      <section className="pane">
        <Head title="Bookmarks" />
        <div className="row">
          <input
            aria-label="Search saved"
            placeholder="Search saved…"
            value={q}
            onChange={(e) => set(e.target.value)}
          />
          <select
            aria-label="Category"
            value={kind}
            onChange={(e) => filter(e.target.value)}
          >
            {["", "funded", "discover", "requested", "practice"].map((k) => (
              <option key={k} value={k}>
                {k || "All categories"}
              </option>
            ))}
          </select>
        </div>
        {list(false)}
      </section>
      <section className="pane">
        <Head title="Recently viewed">
          {!!data.library.recent.length && (
            <AlertDialog
              trigger={<button>Clear history</button>}
              title="Clear recent opportunities?"
              onConfirm={() =>
                run(() => service.clearRecent(), "History cleared")
              }
            >
              Remove this account’s browsing history on this device.
            </AlertDialog>
          )}
        </Head>
        {list(true)}
      </section>
    </div>
  );
}
