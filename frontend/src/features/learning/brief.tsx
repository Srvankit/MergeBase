import Link from "next/link";
import { catalogue } from "./engine";
export function ChallengeBrief({ id }: { id: string }) {
  const c = catalogue.challenges.find((x) => x.id === id);
  if (!c) return null;
  const unit = catalogue.paths.find((p) => p.id === c.path)?.units[0];
  return (
    <div className="stack">
      <strong>Practice exercise — no financial reward.</strong>
      <p>{c.scenario}</p>
      <ol>
        <li>1. Recreate the smallest input on paper.</li>
        <li>2. Compare expected and observed behavior.</li>
        <li>
          3.{" "}
          {c.track === "Testing"
            ? "Draft an assertion and a control."
            : "Identify the boundary and suggest a correction."}
        </li>
      </ol>
      <p>
        Submit a short explanation. Only the choice of diagnostic check can be
        evaluated. Notes and code stay unassessed.
      </p>
      <Link href={"/learn/paths/" + c.path}>Related learning path →</Link>
      {unit && (
        <Link href={"/learn/lessons/" + unit.lessons[0]!.id}>
          Read · {unit.lessons[0]!.title}
        </Link>
      )}
    </div>
  );
}
