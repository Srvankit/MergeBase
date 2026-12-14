import {
  categories,
  keys,
  sorting,
  type Category,
  type Field,
  type Options,
  type Query,
  type Sort,
} from "../../services/contracts/marketplace.ts";
export const pageSizes = [6, 12, 24];
export function applicable(category: Category, key: Field) {
  if (["mode", "availability", "deadline", "currency"].includes(key))
    return category === "funded";
  if (key === "fresh") return category === "discover";
  if (["trust", "repo", "reliability"].includes(key))
    return category !== "practice";
  return true;
}
export function sorts(category: Category) {
  return (Object.keys(sorting) as Sort[]).filter((s) =>
    s === "recent"
      ? category === "recent"
      : ["high", "low", "ending"].includes(s)
        ? category === "funded"
        : true,
  );
}
export const normalize = (s: string) =>
  s
    .replace(/[\u0000-\u001f\u007f]/gu, " ")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 100);
function pick<T extends string>(value: string | null, values: readonly T[]) {
  return values.find((v) => v === value);
}
export function toMinor(value: string | null) {
  if (!value || !/^\d{1,8}(\.\d{1,2})?$/.test(value)) return undefined;
  const [whole, part = ""] = value.split(".");
  return Number(whole) * 100 + Number(part.padEnd(2, "0"));
}
export function major(amount: number) {
  return (
    Math.floor(amount / 100) +
    (amount % 100 ? "." + String(amount % 100).padStart(2, "0") : "")
  );
}
export function parseQuery(
  input: string,
  options: Options,
  development = false,
): Query {
  const p = new URLSearchParams(input);
  const category = pick(p.get("category"), categories) ?? "funded";
  const filters: Query["filters"] = {};
  for (const key of keys) {
    if (!applicable(category, key)) continue;
    const chosen = new Set(p.getAll(key));
    const values = options[key].filter((v) => chosen.has(v));
    if (values.length) filters[key] = values;
  }
  let min = category === "funded" ? toMinor(p.get("min")) : undefined;
  let max = category === "funded" ? toMinor(p.get("max")) : undefined;
  if (min !== undefined && max !== undefined && min > max)
    [min, max] = [max, min];
  const page = Number(p.get("page"));
  const size = Number(p.get("size"));
  return {
    category,
    filters,
    min,
    max,
    q: normalize(p.get("q") ?? ""),
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    size: pageSizes.includes(size) ? size : 6,
    sort:
      pick(p.get("sort"), sorts(category)) ??
      (category === "recent" ? "recent" : "relevance"),
    view: pick(p.get("view"), ["list", "grid"] as const),
    demo: development
      ? pick(p.get("demo"), ["loading", "error"] as const)
      : undefined,
  };
}
export function serialize(q: Query) {
  const p = new URLSearchParams();
  p.set("category", q.category);
  if (q.q) p.set("q", q.q);
  for (const k of keys) for (const v of q.filters[k] ?? []) p.append(k, v);
  if (q.min !== undefined) p.set("min", major(q.min));
  if (q.max !== undefined) p.set("max", major(q.max));
  if (q.sort !== (q.category === "recent" ? "recent" : "relevance"))
    p.set("sort", q.sort);
  if (q.page !== 1) p.set("page", String(q.page));
  if (q.size !== 6) p.set("size", String(q.size));
  if (q.view) p.set("view", q.view);
  if (q.demo) p.set("demo", q.demo);
  return p.toString();
}
export function updateQuery(
  current: Query,
  patch: Partial<Query>,
  options: Options,
  development = false,
) {
  const next = { ...current, page: 1, ...patch };
  if (
    patch.category &&
    patch.category !== current.category &&
    [patch.category, current.category].includes("recent")
  )
    next.sort = patch.category === "recent" ? "recent" : "relevance";
  return parseQuery(serialize(next), options, development);
}
