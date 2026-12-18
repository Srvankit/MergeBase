"use client";
import Link from "next/link";

import { LazyMotion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  Clock3,
  Compass,
  GraduationCap,
  HandCoins,
  LayoutGrid,
  List,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Layers,
} from "lucide-react";
import {
  Button,
  Feedback,
  IconButton,
  ButtonGroup,
} from "@/components/ui/core";
import { Select } from "@/components/ui/forms";
import {
  sorting,
  type Category,
  type Query,
  type Sort,
} from "@/services/contracts/marketplace";
import { marketplace } from "./service";
import { normalize, pageSizes, sorts } from "./query";
import { useMarket, type Change } from "./use-market";
import { Chips, Filters, MobileFilters } from "./filters";
import { OpportunityCard } from "./opportunity";
import { utc } from "./presentation";
import { Loading } from "./loading";
const motionFeatures = () =>
  import("motion/react").then((module) => module.domMax);
const icons = {
  funded: Layers,
  discover: Compass,
  requested: HandCoins,
  practice: GraduationCap,
  saved: Bookmark,
  recent: Clock3,
};
function SearchBar({ query, change }: { query: Query; change: Change }) {
  const [value, set] = useState(query.q);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [previous, remember] = useState(query.q);
  if (previous !== query.q) {
    remember(query.q);
    set(query.q);
  }
  useEffect(() => () => clearTimeout(timer.current), [query.q]);
  function submit(next: string) {
    clearTimeout(timer.current);
    if (normalize(next) !== query.q) change({ q: normalize(next) });
  }
  return (
    <form
      role="search"
      className="market-search"
      onSubmit={(e) => {
        e.preventDefault();
        submit(value);
      }}
    >
      <Search aria-hidden size={20} />
      <input
        ref={input}
        aria-label="Search opportunities"
        type="search"
        placeholder="Search issues, repos or skills"
        maxLength={100}
        value={value}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            set("");
            submit("");
          }
        }}
        onChange={(e) => {
          const next = e.target.value;
          set(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => submit(next), 300);
        }}
      />
      {value && (
        <IconButton
          label="Clear search"
          onClick={() => {
            set("");
            submit("");
            input.current?.focus();
          }}
        >
          <X />
        </IconButton>
      )}
    </form>
  );
}
function Pages({
  page,
  total,
  go,
}: {
  page: number;
  total: number;
  go: (n: number) => void;
}) {
  return (
    <nav aria-label="Result pages" className="row justify-center gap-1">
      <IconButton
        label="Previous page"
        disabled={page === 1}
        onClick={() => go(page - 1)}
      >
        <ChevronLeft />
      </IconButton>
      {Array.from({ length: total }, (_, i) => i + 1)
        .filter((n) => n === 1 || n === total || Math.abs(n - page) <= 1)
        .map((n, i, arr) => (
          <span key={n}>
            {n > (arr[i - 1] ?? 0) + 1 && <span aria-hidden>…</span>}
            <Button
              aria-current={n === page ? "page" : undefined}
              variant={n === page ? "primary" : "ghost"}
              onClick={() => go(n)}
            >
              {n}
            </Button>
          </span>
        ))}
      <IconButton
        label="Next page"
        disabled={page === total}
        onClick={() => go(page + 1)}
      >
        <ChevronRight />
      </IconButton>
    </nav>
  );
}
function Branches() {
  return (
    <svg
      aria-hidden
      className="market-graph"
      viewBox="0 0 360 132"
      fill="none"
      stroke="currentColor"
    >
      <path d="M0 100H360M0 32H96C140 32 145 100 190 100M100 100C154 100 153 58 205 58H360M204 58C255 58 260 18 304 18H360" />
      {[
        [45, 32],
        [96, 32],
        [70, 100],
        [190, 100],
        [255, 100],
        [330, 100],
        [205, 58],
        [280, 58],
        [304, 18],
      ].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="5"
          fill="var(--background)"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}
export function Market() {
  const {
    library,
    query,
    data,
    failed,
    notice,
    change,
    view,
    save,
    preview,
    switchView,
    clearRecent,
    recover,
  } = useMarket();
  const category = query.category;
  const head = useRef<HTMLHeadingElement>(null);
  const local = category === "saved" || category === "recent";
  const emptyLibrary = local && !library?.[category].length;
  const filters = { query, change, data: data! };
  const label = (c: Category) => c[0]!.toUpperCase() + c.slice(1);
  return (
    <>
      <div className="market-intro">
        <Branches />
        <p className="meta text-primary">MARKETPLACE · DEMO DATA</p>
        <h1>Find your next meaningful contribution.</h1>
        <p className="secondary">
          Browse open-source issues, funded bounties and practice challenges.
          All rewards and verification are simulated.
        </p>
        <SearchBar query={query} change={change} />
        <div className="row text-sm mt-3">
          <Link className="text-primary py-2" href="/bounties/create">
            + Create bounty
          </Link>
          <Link className="py-2" href="/requests/create">
            Request funding
          </Link>
          <Link className="py-2" href="/bounties/drafts">
            Drafts
          </Link>
        </div>
      </div>
      {failed ? (
        <Feedback state="retry" retry={recover}>
          Could not load the marketplace. Try the sample catalog again.
        </Feedback>
      ) : !data || !library || query.demo === "loading" ? (
        <div className="stack">
          {query.demo === "loading" && (
            <Button onClick={recover}>Finish loading preview</Button>
          )}
          <Loading list={view === "list"} />
        </div>
      ) : (
        <>
          <nav
            aria-label="Opportunity categories"
            className="categories"
            data-category={category}
          >
            {marketplace.categories.map((c) => {
              const Icon = icons[c];
              return (
                <button
                  key={c}
                  aria-current={c === category ? "page" : undefined}
                  onClick={() => change({ category: c })}
                >
                  <Icon size={16} aria-hidden />
                  {label(c)}
                  <span>{data.counts[c]}</span>
                </button>
              );
            })}
          </nav>
          <div className="market-layout">
            <aside aria-label="Advanced filters" className="hidden lg:block">
              <Filters {...filters} />
            </aside>
            <section className="stack min-w-0 gap-4" aria-label="Opportunities">
              <div className="row justify-between">
                <h2
                  ref={head}
                  tabIndex={-1}
                  className="card-title scroll-mt-24"
                  aria-live="polite"
                >
                  {data.total} {data.total === 1 ? "result" : "results"}{" "}
                  <span className="meta font-normal">· {label(category)}</span>
                </h2>
                <div className="row gap-2">
                  <MobileFilters {...filters} />
                  <Select
                    className="field w-auto max-w-full"
                    aria-label="Sort opportunities"
                    value={query.sort}
                    onChange={(e) => change({ sort: e.target.value as Sort })}
                  >
                    {sorts(category).map((k) => (
                      <option key={k} value={k}>
                        {sorting[k]}
                      </option>
                    ))}
                  </Select>
                  <ButtonGroup label="View mode">
                    <IconButton
                      label="Grid view"
                      aria-pressed={view === "grid"}
                      onClick={() => switchView("grid")}
                    >
                      <LayoutGrid />
                    </IconButton>
                    <IconButton
                      label="List view"
                      aria-pressed={view === "list"}
                      onClick={() => switchView("list")}
                    >
                      <List />
                    </IconButton>
                  </ButtonGroup>
                </div>
              </div>
              <Chips query={query} change={change} />
              <div className="row justify-between caption">
                <span>
                  Sample snapshot · {utc(data.asOf)} UTC · Difficulty is
                  estimated
                </span>
                <span>Saved & recent on this device</span>
                {category === "recent" && !emptyLibrary && (
                  <Button size="sm" variant="outline" onClick={clearRecent}>
                    Clear history
                  </Button>
                )}
              </div>
              {data.total ? (
                <>
                  <LazyMotion features={motionFeatures} strict>
                    <MotionConfig
                      reducedMotion="user"
                      transition={{ duration: 0.22 }}
                    >
                      <div className={"results " + view + "-mode"}>
                        {data.items.map((item) => (
                          <OpportunityCard
                            key={item.id}
                            view={view}
                            recent={category === "recent"}
                            item={item}
                            q={query.q}
                            saved={library.saved.includes(item.id)}
                            save={save}
                            preview={preview}
                            asOf={data.asOf}
                          />
                        ))}
                      </div>
                    </MotionConfig>
                  </LazyMotion>
                  <div className="row justify-between border-t pt-5">
                    <label className="row caption">
                      Per page
                      <Select
                        className="field w-auto"
                        value={query.size}
                        onChange={(e) =>
                          change({ size: Number(e.target.value) })
                        }
                      >
                        {pageSizes.map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </Select>
                    </label>
                    <Pages
                      page={data.page}
                      total={data.pages}
                      go={(page) => {
                        change({ page });
                        head.current?.focus();
                      }}
                    />
                    <span className="meta">
                      Page {data.page} of {data.pages}
                    </span>
                  </div>
                </>
              ) : (
                <Feedback state="empty">
                  {emptyLibrary
                    ? category === "saved"
                      ? "Bookmark an opportunity to keep it here."
                      : "Open a title to see its summary and add it to your history."
                    : "No " +
                      label(category).toLowerCase() +
                      " opportunities match. Try fewer filters or another search."}
                  <div>
                    <Button
                      className="mt-4"
                      variant="secondary"
                      onClick={() =>
                        change({
                          category: emptyLibrary ? "funded" : category,
                          q: "",
                          filters: {},
                          min: undefined,
                          max: undefined,
                        })
                      }
                    >
                      {emptyLibrary
                        ? "Browse funded"
                        : "Reset search and filters"}
                    </Button>
                  </div>
                </Feedback>
              )}
            </section>
          </div>
        </>
      )}
      <div role="status" className="market-notice" key={notice}>
        {notice}
      </div>
    </>
  );
}
