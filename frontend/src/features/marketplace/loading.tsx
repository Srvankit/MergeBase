import { Card, Skeleton } from "@/components/ui/core";
export function Loading({ list = false }: { list?: boolean }) {
  return (
    <div role="status" className="stack">
      <span>Loading opportunities…</span>
      <div className={list ? "stack" : "tiles"}>
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="stack">
            <Skeleton />
            <Skeleton />
            {!list && <Skeleton />}
          </Card>
        ))}
      </div>
    </div>
  );
}
