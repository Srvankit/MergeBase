import type { Path } from "../services/contracts/learning";
export const engineering: Path[] = [
  {
    id: "debug",
    title: "Debugging systems",
    goal: "Trace a failure across boundaries without guessing its cause.",
    topics: ["Debugging", "Tracing", "CLI", "Go"],
    difficulty: "Intermediate",
    practice: "practice-3",
    version: 1,
    units: [
      {
        id: "debug-1",
        title: "Capture a symptom",
        version: 1,
        lessons: [
          {
            id: "debug-1-1",
            title: "Separate fact from theory",
            concept:
              "A report of blank output is an observation. A blocked stream is one hypothesis among several. Capture input size, exit status and the last visible event before deciding what to change.",
            example: "input 10 MB / exit 0 / lines shown 0",
            exercise:
              "Write two rival explanations and a check that distinguishes them.",
            choice: "Record output before assigning cause",
            trap: "Assume the first theory is correct",
            version: 1,
          },
          {
            id: "debug-1-2",
            title: "Reduce the input",
            concept:
              "A smaller fixture shortens the distance between input and failure. Remove independent sections and keep the smallest version that still exhibits the same symptom.",
            example: "100 rows → 50 → 25 → one empty row",
            exercise:
              "Explain how you would check that the minimized example still fails for the same reason.",
            choice: "Retain the original failure signal",
            trap: "Accept any new error as reproduction",
            version: 1,
          },
        ],
      },
      {
        id: "debug-2",
        title: "Follow data",
        version: 1,
        lessons: [
          {
            id: "debug-2-1",
            title: "Mark the boundary",
            concept:
              "Comparing counts on either side of a transformation locates where values disappear. Use synthetic identifiers and counts to avoid recording private payloads.",
            example: "received 12 → parsed 12 → emitted 0",
            exercise:
              "Which transformation would you inspect first and what small signal would confirm it?",
            choice: "Compare adjacent stages",
            trap: "Log every raw payload",
            version: 1,
          },
          {
            id: "debug-2-2",
            title: "Link related events",
            concept:
              "Interleaved events from independent jobs can look like a single failure. Group by a stable synthetic correlation reference before interpreting sequence.",
            example: "job A start / job B start / job A done",
            exercise:
              "Draw the two timelines and identify the missing observation.",
            choice: "Group events by job identity",
            trap: "Treat adjacent log lines as one job",
            version: 1,
          },
        ],
      },
      {
        id: "debug-3",
        title: "Check the explanation",
        version: 1,
        lessons: [
          {
            id: "debug-3-1",
            title: "Test one hypothesis",
            concept:
              "Changing a buffer and a timeout together prevents attribution. Keep the fixture and clock fixed, change one condition and predict the result before observing it.",
            example: "A: size 4 / B: size 8 / timeout fixed",
            exercise:
              "Define an outcome that would contradict a buffer-size explanation.",
            choice: "Vary one condition",
            trap: "Change every setting together",
            version: 1,
          },
          {
            id: "debug-3-2",
            title: "Document residual risk",
            concept:
              "A local fix may leave an edge case in a slower environment. Record the conditions you observed and the missing workload so someone else can extend the check.",
            example: "small stream passes / sustained load unknown",
            exercise:
              "Offer a bounded follow-up measurement for a longer stream.",
            choice: "Report remaining uncertainty",
            trap: "Generalize from one small run",
            version: 1,
          },
        ],
      },
    ],
  },
  {
    id: "api",
    title: "Reliable API clients",
    goal: "Preserve request intent across retries and partial failures.",
    topics: ["HTTP", "Node.js", "TypeScript", "Backend"],
    difficulty: "Intermediate",
    practice: "practice-1",
    version: 1,
    units: [
      {
        id: "api-1",
        title: "Model a request",
        version: 1,
        lessons: [
          {
            id: "api-1-1",
            title: "Keep intent explicit",
            concept:
              "A request carries more than a URL. Method, payload and caller options affect meaning. Reconstructing from a URL alone can drop a caller's representation preference.",
            example:
              'const options = { headers: { Accept: "application/json" } }',
            exercise:
              "List the properties a retry must preserve for a fictional read operation.",
            choice: "Preserve relevant request options",
            trap: "Rebuild from the URL alone",
            version: 1,
          },
          {
            id: "api-1-2",
            title: "Distinguish absence",
            concept:
              "An empty collection is a valid response when a query matches nothing. A missing collection may signal a malformed response. Treat the states separately when the contract requires an array.",
            example: "Array.isArray(data.items)",
            exercise:
              "Sketch two user messages for empty and malformed responses.",
            choice: "Validate the response shape",
            trap: "Convert every failure to an empty list",
            version: 1,
          },
        ],
      },
      {
        id: "api-2",
        title: "Handle uncertainty",
        version: 1,
        lessons: [
          {
            id: "api-2-1",
            title: "Interpret a timeout",
            concept:
              "A timeout tells the caller that a response did not arrive in time. The remote side may have processed the work. Retrying a non-idempotent operation can duplicate its effect.",
            example: "sent → result unknown → reconcile",
            exercise:
              "Explain why a lost reply differs from a rejected request.",
            choice: "Check the prior outcome",
            trap: "Assume a timeout proves rejection",
            version: 1,
          },
          {
            id: "api-2-2",
            title: "Bound the work",
            concept:
              "Retries amplify load when dependencies struggle. Retry only when the operation is safe to repeat and the failure is transient. Respect server backoff guidance, define a retry budget and stop on cancellation or permanent errors. Count the initial attempt separately from retries.",
            example: "1 initial + 2 retries = 3 attempts",
            exercise: "Draw the sequence for a success on the second attempt.",
            choice: "Stop once the operation succeeds",
            trap: "Exhaust retries after success",
            version: 1,
          },
        ],
      },
      {
        id: "api-3",
        title: "Make recovery legible",
        version: 1,
        lessons: [
          {
            id: "api-3-1",
            title: "Classify errors",
            concept:
              "A malformed input needs correction while a temporary outage may allow a later retry. A single generic retry action can leave users trapped in a loop.",
            example: "invalid input → edit / unavailable → retry later",
            exercise:
              "Draft a recovery action for each case without exposing private request details.",
            choice: "Match recovery to failure type",
            trap: "Repeat unchanged invalid input",
            version: 1,
          },
          {
            id: "api-3-2",
            title: "Handle cancellation",
            concept:
              "A slow previous request may complete after a newer selection. Associate each response with the selection that started it and ignore obsolete updates.",
            example: "if (requestId === currentId) show(result)",
            exercise:
              "Draw two requests that finish in reverse order and label which may update the view.",
            choice: "Check the current request identity",
            trap: "Display whichever response arrives last",
            version: 1,
          },
        ],
      },
    ],
  },
  {
    id: "data",
    title: "Data and pagination",
    goal: "Keep records stable across reads, imports and exports.",
    topics: ["PostgreSQL", "SQLite", "Python", "Databases"],
    difficulty: "Intermediate",
    practice: "practice-5",
    version: 1,
    units: [
      {
        id: "data-1",
        title: "Identify records",
        version: 1,
        lessons: [
          {
            id: "data-1-1",
            title: "Choose a stable key",
            concept:
              "A display title is mutable and may collide with another title. A stable key lets a later change update the same row without changing the identity used in links.",
            example: "id 17 → title Draft → title Published",
            exercise:
              "Describe the failure when two drafts share a title used as a key.",
            choice: "Use a stable unique identifier",
            trap: "Use the current title as identity",
            version: 1,
          },
          {
            id: "data-1-2",
            title: "Handle missing values",
            concept:
              "A missing measurement differs from a measured zero. Replacing missing values with zero can change a mean and suggest observations that never happened.",
            example: "values = [4, null, 6]",
            exercise:
              "Compute the mean over observed values and give the denominator.",
            choice: "Count observations explicitly",
            trap: "Treat every unknown as zero",
            version: 1,
          },
        ],
      },
      {
        id: "data-2",
        title: "Page a result",
        version: 1,
        lessons: [
          {
            id: "data-2-1",
            title: "Break ties",
            concept:
              "Ordering by a nonunique timestamp leaves tied records without a stable relative order. A unique secondary field makes the order deterministic for a fixed dataset.",
            example: "ORDER BY created_at ASC, id ASC",
            exercise:
              "Order three equal timestamps with keys 8, 3 and 4. Draw the first page of two.",
            choice: "Add a unique tie-breaker",
            trap: "Assume timestamps are always unique",
            version: 1,
          },
          {
            id: "data-2-2",
            title: "Advance the cursor",
            concept:
              "A cursor must describe the same order as the query. For ascending non-null keys in a fixed PostgreSQL dataset, a strict row comparison after the last pair excludes the already returned row.",
            example: "WHERE (created_at, id) > (:time, :id)",
            exercise:
              "Explain why using only time drops the final tied record on the next page.",
            choice: "Carry both ordering values",
            trap: "Store the last timestamp alone",
            version: 1,
          },
        ],
      },
      {
        id: "data-3",
        title: "Preserve the round trip",
        version: 1,
        lessons: [
          {
            id: "data-3-1",
            title: "Report a bad row",
            concept:
              "An import may reject some rows under an explicit partial-success policy. Preserve original input positions so the caller can repair the right row after filtering.",
            example: "row 1 valid / row 2 invalid / row 3 valid",
            exercise:
              "Design an error message that identifies the input row and field without echoing its content.",
            choice: "Keep the source row number",
            trap: "Renumber failures after filtering",
            version: 1,
          },
          {
            id: "data-3-2",
            title: "Test encoding",
            concept:
              "A file that looks correct in one viewer can still fail when imported elsewhere. Agree on the encoding and compare the decoded field values with the originals.",
            example: "Tokyo,東京 → UTF-8 → Tokyo,東京",
            exercise:
              "Add an accented value and a quoted comma. Explain why splitting on every comma is insufficient.",
            choice: "Check decoded fields after import",
            trap: "Inspect byte length alone",
            version: 1,
          },
        ],
      },
    ],
  },
  {
    id: "docs",
    title: "Technical communication",
    goal: "Make a change easy to evaluate and reproduce.",
    topics: ["Documentation", "GitHub", "Communication"],
    difficulty: "Beginner",
    practice: "practice-16",
    version: 1,
    units: [
      {
        id: "docs-1",
        title: "Write a useful issue",
        version: 1,
        lessons: [
          {
            id: "docs-1-1",
            title: "Name the effect",
            concept:
              "Readers scan titles to decide relevance. Name the affected surface and observed behavior. Keep proposed implementation details separate until the failure is understood.",
            example: "Preview drops the last code line",
            exercise:
              "Rewrite a vague title about a broken screen to include a visible effect.",
            choice: "Describe the affected behavior",
            trap: "Use a title that says only urgent",
            version: 1,
          },
          {
            id: "docs-1-2",
            title: "Choose a small example",
            concept:
              "A short example lets readers compare their environment with yours. Include prerequisites that change the result and replace private values with synthetic ones.",
            example: "input: two lines / expected: two / actual: one",
            exercise:
              "Draft a three-step reproduction using a fictional example and an explicit expected output.",
            choice: "Give a minimal synthetic fixture",
            trap: "Attach an entire private dataset",
            version: 1,
          },
        ],
      },
      {
        id: "docs-2",
        title: "Describe a patch",
        version: 1,
        lessons: [
          {
            id: "docs-2-1",
            title: "Explain the tradeoff",
            concept:
              "A solution often moves complexity. Explain which constraint led to the chosen approach and one alternative that would behave differently.",
            example: "Keep line endings to preserve blank lines",
            exercise:
              "Describe the effect of trimming whitespace on an example containing indentation.",
            choice: "Connect a decision to a constraint",
            trap: "Declare the approach universally optimal",
            version: 1,
          },
          {
            id: "docs-2-2",
            title: "List verification",
            concept:
              "A reviewer needs enough detail to repeat the relevant checks. Record the environment, action and observed result next to each other to avoid ambiguous claims.",
            example: "Chrome / Preview / trailing line visible",
            exercise:
              "Add a second case for an empty block and distinguish a planned check from an executed one.",
            choice: "Report observed results precisely",
            trap: "Present planned checks as passed",
            version: 1,
          },
        ],
      },
      {
        id: "docs-3",
        title: "Close a review loop",
        version: 1,
        lessons: [
          {
            id: "docs-3-1",
            title: "Respond to a concern",
            concept:
              "Restate the concern briefly and identify the changed behavior. If a request remains unresolved, explain the open question so the reviewer can decide.",
            example: "Revision 2 keeps indentation. Should tabs expand?",
            exercise:
              "Write a response about an edge case you cannot yet reproduce.",
            choice: "Identify what remains open",
            trap: "Mark unresolved questions fixed",
            version: 1,
          },
          {
            id: "docs-3-2",
            title: "Update the guide",
            concept:
              "Documentation and behavior drift when examples describe a previous version. Tie the example to its applicable release and check the expected output after a change.",
            example: "v1: plain text → v2: fenced block",
            exercise:
              "Draft a migration note with a before example and an after example.",
            choice: "Label version-specific examples",
            trap: "Replace history without context",
            version: 1,
          },
        ],
      },
    ],
  },
];
