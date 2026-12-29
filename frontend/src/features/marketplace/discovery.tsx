"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/core";
import { participantStore } from "@/services/api/session-store";
import {
  repositories,
  browse,
  categories,
  guestReferences,
  loadLibrary,
  saveLibrary,
  storeGuest,
  detail,
  type Query,
} from "@/services/api/market";
import { Resource } from "../identity/live";
import { Branches } from "./branches";
import { Loading } from "./loading";
const loading = { state: "loading" } as const;
const server = () => loading;
type Store = ReturnType<typeof participantStore>;
const sorts = [
  "relevance",
  "newest",
  "updated",
  "difficulty",
  "high",
  "low",
  "ending",
  "recent",
] as const;
export function Market() {
  const params = useSearchParams(),
    router = useRouter();
  const [store] = useState(participantStore);
  const session = useSyncExternalStore(store.subscribe, store.current, server);
  useEffect(() => store.start().stop, [store]);
  const category =
    categories.find((c) => c === params.get("category")) ?? "funded";
  const paid = ["funded", "recent", "saved"].includes(category);
  const options = sorts.filter((s) =>
    s === "recent"
      ? category === "recent"
      : paid || !["high", "low", "ending"].includes(s),
  );
  const page = Number(params.get("page"));
  const query: Query = {
    category,
    limit: 20,
    page: Number.isInteger(page) && page >= 1 && page <= 500 ? page : 1,
    sort: options.find((s) => s === params.get("sort")) ?? "relevance",
    q: params.get("q") ?? "",
  };
  const filter = params.get("filter");
  if (filter) query.filter = filter;
  function change(delta: Partial<Query>) {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...query, page: 1, ...delta }))
      if (v !== undefined && v !== "") next.set(k, String(v));
    router.push("/marketplace?" + next, { scroll: false });
  }
  return (
    <>
      <div className="market-intro">
        <Branches />
        <p className="meta text-primary">MARKETPLACE</p>
        <h1>Find your next meaningful contribution.</h1>
        <p className="secondary">
          Explore open-source work and practice challenges. All funding is
          simulated.
        </p>
        <form
          className="market-search"
          key={query.q}
          onSubmit={(e) => {
            e.preventDefault();
            change({ q: String(new FormData(e.currentTarget).get("q") ?? "") });
          }}
        >
          <Search aria-hidden />
          <input
            type="search"
            name="q"
            maxLength={120}
            aria-label="Search opportunities"
            placeholder="Search opportunities"
            defaultValue={query.q}
          />
          <Button type="submit">Search</Button>
        </form>
      </div>
      <div className="flex flex-wrap gap-2 mb-5">
        {categories.map((c) => (
          <Button
            key={c}
            variant={category === c ? "primary" : "ghost"}
            aria-pressed={category === c}
            onClick={() =>
              change({ category: c, sort: "relevance", filter: undefined })
            }
          >
            {c[0]?.toUpperCase()}
            {c.slice(1)}
          </Button>
        ))}
        <select
          aria-label="Sort opportunities"
          disabled={
            session.state === "confirmed" &&
            session.value.kind === "guest" &&
            ["saved", "recent"].includes(category)
          }
          className="field w-auto"
          value={query.sort}
          onChange={(e) =>
            change({ sort: options.find((s) => s === e.target.value) })
          }
        >
          {options.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {session.state === "loading" ? (
        <Loading />
      ) : session.state !== "confirmed" ? (
        <div role="status">
          Session unavailable or changed.{" "}
          <Button onClick={() => location.reload()}>Refresh</Button>
        </div>
      ) : (
        <>
          <RepositorySearch store={store} />
          <Results
            key={JSON.stringify(query) + store.scope.current().generation}
            store={store}
            query={query}
            csrf={session.value.kind === "guest" ? null : session.value.csrf}
            change={change}
          />
        </>
      )}
    </>
  );
}
type Card = Extract<
  Awaited<ReturnType<typeof detail>>,
  { state: "confirmed" }
>["value"];
type Library = ReturnType<typeof guestReferences>;
function Results({
  store,
  query,
  csrf,
  change,
}: {
  store: Store;
  query: Query;
  csrf: string | null;
  change: (delta: Partial<Query>) => void;
}) {
  const [view, set] = useState<{
    items: Card[];
    total: number;
    lib: Library;
    tag?: string;
    facets: Record<string, Record<string, number>>;
  } | null>(null);
  const [message, show] = useState("");
  const [busy, lock] = useState(false);
  const { scope } = store;
  useEffect(() => {
    const abort = new AbortController();
    const signal = abort.signal;
    async function load() {
      const account = csrf ? await loadLibrary(scope) : null;
      if (signal.aborted) return;
      if (account && account.state !== "confirmed") throw Error();
      const lib = account?.value.data ?? guestReferences(localStorage);
      const tag = account?.value.edition;
      const category = query.category;
      if (!csrf && (category === "saved" || category === "recent")) {
        const items: Card[] = [];
        for (const key of lib[category]) {
          if (signal.aborted) return;
          const item = await detail(scope, key, signal);
          if (item.state === "confirmed") {
            if (
              item.value.title
                .toLowerCase()
                .includes(query.q?.toLowerCase() ?? "")
            )
              items.push(item.value);
          } else if (item.status !== 404 && item.status !== 403) throw Error();
        }
        const start = (query.page - 1) * query.limit;
        if (!signal.aborted)
          set({
            items: items.slice(start, start + query.limit),
            total: items.length,
            lib,
            facets: {},
          });
        return;
      }
      const result = await browse(scope, query, signal);
      if (signal.aborted) return;
      if (result.state !== "confirmed") {
        show(
          result.status === 400
            ? "Invalid search or filters."
            : "Opportunities unavailable.",
        );
        return;
      }
      set({ ...result.value, lib, tag });
    }
    load().catch(() => {
      if (!signal.aborted) show("Library or marketplace unavailable.");
    });
    return () => abort.abort();
  }, [scope, query, csrf]);
  if (!view)
    return message ? (
      <div role="alert">
        {message} <Button onClick={() => location.reload()}>Retry</Button>
      </div>
    ) : (
      <Loading />
    );
  async function save(key: string) {
    if (!view || busy) return;
    const { lib, tag } = view;
    const saved = lib.saved.includes(key)
      ? lib.saved.filter((k) => k !== key)
      : [...lib.saved, key];
    if (saved.length > 240) {
      show("Remove a saved opportunity before adding another.");
      return;
    }
    lock(true);
    try {
      if (csrf && tag) {
        const result = await saveLibrary(scope, csrf, { ...lib, saved }, tag);
        if (result.state !== "confirmed") {
          show(
            result.state === "unknown"
              ? "Outcome unknown. Refresh before trying again."
              : "Unable to update library.",
          );
          return;
        }
        set({ ...view, lib: result.value.data, tag: result.value.edition });
      } else if (!csrf) {
        storeGuest(localStorage, { ...lib, saved });
        set({ ...view, lib: { ...lib, saved } });
      }
      if (query.category === "saved") location.reload();
      show("Library updated.");
    } catch {
      show("Could not update your library.");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="stack">
      <div className="row justify-between">
        <span role="status">{view.total} opportunities</span>
        <select
          aria-label="Filter opportunities"
          value={query.filter ?? ""}
          className="field w-auto"
          onChange={(e) => change({ filter: e.target.value })}
        >
          <option value="">All filters</option>
          {Object.entries(view.facets).map(([field, values]) => (
            <optgroup key={field} label={field}>
              {Object.entries(values).map(([value, count]) => (
                <option key={value} value={field + "=" + value}>
                  {value} ({count})
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      <span role="status">{message}</span>
      {!view.items.length ? (
        <p>No opportunities on this page.</p>
      ) : (
        <div className={"results " + view.lib.view + "-mode"}>
          {view.items.map((item) => (
            <article
              key={item.key}
              className="opportunity appear"
              data-saved={view.lib.saved.includes(item.key)}
            >
              <span className="meta text-primary">{item.kind}</span>
              <h3>
                <a
                  href={
                    "/" +
                    {
                      funded: "bounties",
                      practice: "practice",
                      requested: "requests",
                      discover: "issues",
                    }[item.kind] +
                    "/" +
                    item.key
                  }
                >
                  {item.title}
                </a>
              </h3>
              {item.summary !== item.title && <p>{item.summary}</p>}
              {item.reward && (
                <span className="value">
                  USD {Math.floor(item.reward.minorUnits / 100)}.
                  {String(item.reward.minorUnits % 100).padStart(2, "0")}{" "}
                  simulated
                </span>
              )}
              <Button
                variant="outline"
                disabled={busy}
                aria-pressed={view.lib.saved.includes(item.key)}
                onClick={() => save(item.key)}
              >
                {view.lib.saved.includes(item.key)
                  ? "Remove from saved"
                  : "Save"}
              </Button>
            </article>
          ))}
        </div>
      )}
      <div className="row">
        <Button
          disabled={query.page <= 1}
          onClick={() => change({ page: query.page - 1 })}
        >
          Previous
        </Button>
        Page {query.page}
        <Button
          disabled={query.page >= 500 || query.page * query.limit >= view.total}
          onClick={() => change({ page: query.page + 1 })}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

function RepositorySearch({ store }: { store: Store }) {
  const [search, set] = useState<{ q: string; cursor?: string }>();
  return (
    <details>
      <summary>Public repositories</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          set({ q: String(new FormData(e.currentTarget).get("q")).trim() });
        }}
      >
        <label>
          Repository name
          <input className="field" name="q" maxLength={80} />
        </label>
        <Button type="submit">Find repositories</Button>
      </form>
      {search && (
        <Resource
          key={JSON.stringify(search)}
          load={() => repositories(store.scope, search.q, search.cursor)}
        >
          {({ items, cursor }) => (
            <>
              {!items.length && <p>No public repositories found.</p>}
              {items.map((r) => (
                <p key={r.id}>
                  {r.name} · {r.verification}
                </p>
              ))}
              {cursor && (
                <Button onClick={() => set({ ...search, cursor })}>
                  More repositories
                </Button>
              )}
            </>
          )}
        </Resource>
      )}
    </details>
  );
}
