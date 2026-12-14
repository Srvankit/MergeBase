import { inventory, asOf } from "../../mocks/marketplace.ts";
import { workflows } from "./mock-workflows.ts";
import {
  categories,
  keys,
  levels,
  modes,
  type Category,
  type Field,
  type Opportunity,
  type Query,
  type Library,
  type Options,
  type MarketplaceService,
  type Results,
} from "../contracts/marketplace.ts";
import { days } from "../../features/marketplace/presentation.ts";
import { applicable } from "../../features/marketplace/query.ts";
const idOrder = new Intl.Collator("en", { numeric: true });
const ranges = ["Ending soon (48h)", "Within 7 days", "Within 30 days"];
function attributes(o: Opportunity): Options {
  const repo = o.kind === "practice" ? null : o;
  const paid = o.kind === "funded" ? o : null;
  const age = days(asOf, o.updated);
  return {
    tech: o.tech,
    language: [o.language],
    labels: o.labels,
    difficulty: [o.difficulty],
    trust: repo ? [repo.repo.trust] : [],
    repo: repo ? [repo.repo.fullName] : [],
    reliability: repo ? [repo.reliability] : [],
    currency: paid ? [paid.bounty.reward.currency] : [],
    mode: paid ? [modes[paid.bounty.mode]] : [],
    availability: paid ? [paid.availability] : [],
    deadline: paid
      ? ranges.filter(
          (_, i) =>
            paid.bounty.state === "active" &&
            days(paid.deadline, paid.simulatedAt ?? asOf) <= [2, 7, 30][i]!,
        )
      : [],
    fresh:
      o.kind === "discover"
        ? ["Updated today", "Past week", "Past month"].filter(
            (_, i) => age <= [0, 7, 30][i]!,
          )
        : [],
  };
}
function indexItem(item: Opportunity) {
  const values = attributes(item);
  const text = [
    item.title,
    item.description,
    ...Object.values(values).flat(),
    item.kind === "practice"
      ? item.objective + " " + item.track
      : item.maintainer + " #" + item.issue.number,
    item.kind === "discover" ? item.requirements : "",
  ]
    .join(" ")
    .toLowerCase();
  return { item, values, text };
}
let indexed = inventory;
let records = inventory.map(indexItem);
function mapFields<T>(fn: (k: Field) => T) {
  return Object.fromEntries(keys.map((k) => [k, fn(k)])) as Record<Field, T>;
}
const options = mapFields((key) =>
  key === "difficulty"
    ? [...levels]
    : [
        ...new Set([
          ...records.flatMap((r) => r.values[key]),
          ...(key === "availability" ? ["Expired"] : []),
        ]),
      ],
);
function belongs(o: Opportunity, category: Category, library: Library) {
  return category === "saved" || category === "recent"
    ? library[category].includes(o.id)
    : category === o.kind;
}
function amount(o: Opportunity) {
  return o.kind === "funded" ? o.bounty.reward.minorUnits : 0;
}
function browse(q: Query, library: Library): Results {
  const catalog = workflows.catalog();
  if (catalog !== indexed) {
    records = catalog.map(indexItem);
    indexed = catalog;
  }
  const terms = q.q.toLowerCase().split(" ").filter(Boolean);
  const candidates = records.filter((r) =>
    terms.every((t) => r.text.includes(t)),
  );
  const filters = keys.filter((k) => q.filters[k]?.length);
  function matches(
    r: (typeof records)[number],
    category: Category,
    skip?: Field,
  ) {
    if (!belongs(r.item, category, library)) return false;
    if (
      category === "funded" &&
      (amount(r.item) < (q.min ?? 0) || amount(r.item) > (q.max ?? Infinity))
    )
      return false;
    return filters.every(
      (k) =>
        k === skip ||
        !applicable(category, k) ||
        q.filters[k]!.some((v) => r.values[k].includes(v)),
    );
  }
  const counts = Object.fromEntries(
    categories.map((c) => [c, candidates.filter((r) => matches(r, c)).length]),
  ) as Results["counts"];
  const facets = mapFields((k) => {
    const totals: Record<string, number> = {};
    for (const r of candidates)
      if (matches(r, q.category, k))
        for (const v of r.values[k]) totals[v] = (totals[v] ?? 0) + 1;
    return totals;
  });
  function rank(o: Opportunity) {
    switch (q.sort) {
      case "recent":
        return library.recent.indexOf(o.id);
      case "newest":
        return -Date.parse(o.created);
      case "updated":
        return -Date.parse(o.updated);
      case "high":
        return -amount(o);
      case "low":
        return amount(o);
      case "ending":
        return o.kind === "funded" ? Date.parse(o.deadline) : 0;
      case "difficulty":
        return levels.indexOf(o.difficulty);
      case "relevance":
        return -terms.filter((t) => o.title.toLowerCase().includes(t)).length;
    }
  }
  const results = candidates
    .filter((r) => matches(r, q.category))
    .map((r) => r.item)
    .sort((a, b) => rank(a) - rank(b) || idOrder.compare(a.id, b.id));
  const total = results.length,
    pages = Math.max(1, Math.ceil(total / q.size)),
    page = Math.min(q.page, pages);
  return {
    asOf,
    counts,
    facets,
    total,
    pages,
    page,
    size: q.size,
    items: results.slice((page - 1) * q.size, page * q.size),
  };
}
export const mockMarketplace: MarketplaceService = {
  categories,
  options,
  async browse(query, library) {
    return browse(query, library);
  },
  async summary(id) {
    return workflows.catalog().find((o) => o.id === id);
  },
};
