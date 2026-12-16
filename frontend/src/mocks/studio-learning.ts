import { foundations } from "./foundations.ts";
import { engineering } from "./engineering.ts";
import { inventory } from "./marketplace.ts";
import type { Challenge } from "../services/contracts/learning";
export const paths = [...foundations, ...engineering];
const cases = [
  [
    "A timeout triggers a second read. The caller's Accept header disappears.",
    "Compare headers on both attempts",
    "Compare only the final status",
    "api",
  ],
  [
    "Escape closes a submenu and drops focus on the page body.",
    "Check the active element after Escape",
    "Check only the menu's visibility",
    "ui",
  ],
  [
    "A build prints its entire log only after finishing.",
    "Record time to the first emitted line",
    "Measure the final line count alone",
    "debug",
  ],
  [
    "An expired entry is returned at the exact expiry instant.",
    "Fix the clock at the expiry boundary",
    "Only use fresh entries",
    "test",
  ],
  [
    "Two adjacent pages share a timestamp. One row disappears.",
    "Compare ordered IDs across both pages",
    "Compare only the first timestamp",
    "data",
  ],
  [
    "The final code line disappears in a preview.",
    "Compare a two-line block before and after rendering",
    "Check article title length",
    "docs",
  ],
  [
    "Row two is rejected. The error points at row one.",
    "Compare errors against original row positions",
    "Renumber all invalid rows",
    "data",
  ],
  [
    "A multilingual name changes after CSV import.",
    "Round-trip an accented name and compare decoded fields",
    "Check the number of columns alone",
    "data",
  ],
  [
    "Changing contrast hides the active keyboard outline.",
    "Check the focused control before and after the change",
    "Inspect mouse hover alone",
    "ui",
  ],
  [
    "Two queued jobs appear under one parent trace.",
    "Compare each job's parent reference independently",
    "Compare only total job count",
    "debug",
  ],
] as const;
export const challenges: Challenge[] = inventory
  .filter((o) => o.kind === "practice")
  .map((o) => {
    const [scenario, signal, decoy, path] =
      cases[(Number(o.id.split("-")[1]) - 1) % cases.length]!;
    return { ...o, scenario, signal, decoy, path, version: 1 };
  });
