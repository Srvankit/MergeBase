import { useState } from "react";
import { ChevronDown, X, SlidersHorizontal } from "lucide-react";
import {
  fields,
  keys,
  type Query,
  type Results,
} from "@/services/contracts/marketplace";
import { Button } from "@/components/ui/core";
import { Checkbox, Input } from "@/components/ui/forms";
import { Dialog, DialogClose } from "@/components/ui/interactive";
import { marketplace } from "./service";
import { applicable, major, toMinor } from "./query";
import type { Change } from "./use-market";
export type FilterProps = { query: Query; change: Change; data: Results };
function RewardRange({ query, change }: Pick<FilterProps, "query" | "change">) {
  const [error, set] = useState("");
  return (
    <form
      className="py-3 border-b"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const [min, max] = ["min", "max"].map((k) =>
          toMinor(String(form.get(k))),
        );
        if (min !== undefined && max !== undefined && min > max) {
          set("Minimum exceeds maximum.");
          return;
        }
        set("");
        change({ min, max });
      }}
    >
      <strong>Reward · USD</strong>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {(["min", "max"] as const).map((k) => (
          <label className="caption" key={k}>
            {k === "min" ? "Minimum" : "Maximum"}
            <Input
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              name={k}
              defaultValue={query[k] === undefined ? "" : major(query[k])}
            />
          </label>
        ))}
      </div>
      {error && (
        <p className="text-error" role="alert">
          {error}
        </p>
      )}
      <Button
        type="submit"
        variant="secondary"
        size="sm"
        className="mt-2 w-full"
      >
        Apply range
      </Button>
    </form>
  );
}
export function Filters({ query, change, data }: FilterProps) {
  return (
    <div className="facets">
      <div className="row justify-between border-b pb-2">
        <strong className="row gap-2">
          <SlidersHorizontal size={16} />
          Filters
        </strong>
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            change({ filters: {}, min: undefined, max: undefined })
          }
        >
          Reset
        </Button>
      </div>
      {keys
        .filter((k) => applicable(query.category, k))
        .map((k) => (
          <div key={k}>
            <details
              open={
                k === "tech" || k === "difficulty" || !!query.filters[k]?.length
              }
            >
              <summary className="row justify-between min-h-11 font-medium">
                {fields[k]}
                <ChevronDown size={15} />
              </summary>
              <fieldset className="facet-options">
                <legend className="sr-only">{fields[k]}</legend>
                {marketplace.options[k].map((v) => {
                  const chosen = query.filters[k] ?? [];
                  const checked = chosen.includes(v);
                  return (
                    <label key={v} className="flex items-center gap-2 py-1">
                      <Checkbox
                        checked={checked}
                        onChange={() =>
                          change({
                            filters: {
                              ...query.filters,
                              [k]: checked
                                ? chosen.filter((x) => x !== v)
                                : [...chosen, v],
                            },
                          })
                        }
                      />
                      <span className="secondary">{v}</span>
                      <span className="ml-auto meta" aria-hidden>
                        {data.facets[k][v] ?? 0}
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            </details>
            {k === "difficulty" && query.category === "funded" && (
              <RewardRange
                key={query.min + "-" + query.max}
                query={query}
                change={change}
              />
            )}
          </div>
        ))}
    </div>
  );
}
export function MobileFilters(props: FilterProps) {
  return (
    <div className="lg:hidden">
      <Dialog
        sheet
        title="Filter opportunities"
        trigger={
          <Button variant="secondary">
            <SlidersHorizontal />
            Filters
          </Button>
        }
      >
        <Filters {...props} />
        <DialogClose asChild>
          <Button>Show {props.data.total} results</Button>
        </DialogClose>
      </Dialog>
    </div>
  );
}
export function Chips({
  query,
  change,
}: Pick<FilterProps, "query" | "change">) {
  const chips = keys.flatMap((k) =>
    (query.filters[k] ?? []).map((v) => ({
      name: fields[k] + " · " + v,
      remove: () =>
        change({
          filters: {
            ...query.filters,
            [k]: query.filters[k]!.filter((x) => x !== v),
          },
        }),
    })),
  );
  for (const k of ["min", "max"] as const)
    if (query[k] !== undefined)
      chips.push({
        name: k + " $" + major(query[k]),
        remove: () => change({ [k]: undefined }),
      });
  if (query.q)
    chips.unshift({
      name: "Search · " + query.q,
      remove: () => change({ q: "" }),
    });
  if (!chips.length) return null;
  return (
    <div className="row gap-2">
      {chips.map((c) => (
        <Button
          className="chip-filter"
          key={c.name}
          variant="secondary"
          size="sm"
          aria-label={"Remove " + c.name}
          onClick={c.remove}
        >
          {c.name}
          <X />
        </Button>
      ))}
      <Button
        variant="link"
        size="sm"
        onClick={() =>
          change({ q: "", filters: {}, min: undefined, max: undefined })
        }
      >
        Clear all
      </Button>
    </div>
  );
}
