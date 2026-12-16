import type { Path } from "../services/contracts/learning";
export const foundations: Path[] = [
  {
    id: "open",
    title: "Open source foundations",
    goal: "Take a small issue from first reading to a reviewable patch.",
    topics: ["Git", "Documentation", "First contribution"],
    difficulty: "Beginner",
    practice: "practice-2",
    version: 1,
    units: [
      {
        id: "open-1",
        title: "Scope an issue",
        version: 1,
        lessons: [
          {
            id: "open-1-1",
            title: "Read the contract",
            concept:
              "A title is shorthand. Identify a starting state, an action and an observable result before deciding which file to edit. A precise boundary lets a reviewer reject unrelated changes independently.",
            example: "Given an open menu → Escape → focus returns to trigger",
            exercise:
              "Write a separate case for an already closed menu. Which behavior needs clarification?",
            choice: "Ask about the missing boundary",
            trap: "Redesign every navigation control",
            version: 1,
          },
          {
            id: "open-1-2",
            title: "Check ownership",
            concept:
              "A label signals suitability, but another person may already be working on the change. Read the current thread and contribution guide together. Check linked pull requests for overlap.",
            example: "Issue 18 · open / PR 42 · covers keyboard only",
            exercise:
              "Draft a question about pointer support that names the overlapping patch.",
            choice: "Confirm the remaining scope",
            trap: "Assume an open issue is unclaimed",
            version: 1,
          },
        ],
      },
      {
        id: "open-2",
        title: "Build a reproducer",
        version: 1,
        lessons: [
          {
            id: "open-2-1",
            title: "Pin the starting point",
            concept:
              "A failure report is difficult to compare when the base keeps moving. Record the revision and minimal environment separately from the steps so a second reader can repeat them.",
            example: "base = 4ab12 / input = Escape / actual = body",
            exercise:
              "Remove one setup step at a time until the failure disappears. Restore the last necessary step.",
            choice: "Record the failing revision",
            trap: "Use only the label latest",
            version: 1,
          },
          {
            id: "open-2-2",
            title: "Define a control",
            concept:
              "A similar case that should keep working catches fixes that merely suppress the failing behavior. Vary one input so that the comparison has a clear interpretation.",
            example: "Escape → close / ArrowDown → move",
            exercise:
              "Explain why closing on every key would pass only the first example.",
            choice: "Keep an adjacent passing case",
            trap: "Delete unrelated passing cases",
            version: 1,
          },
        ],
      },
      {
        id: "open-3",
        title: "Hand off a patch",
        version: 1,
        lessons: [
          {
            id: "open-3-1",
            title: "Describe the change",
            concept:
              "A useful summary maps each changed behavior to the reason it matters. Keep the implementation detail in a second paragraph so a reviewer can evaluate intent first.",
            example: "Before: focus lost. After: trigger receives focus.",
            exercise:
              "Write two sentences about the effect on someone using a keyboard.",
            choice: "Explain the observable effect",
            trap: "List filenames alone",
            version: 1,
          },
          {
            id: "open-3-2",
            title: "State verification limits",
            concept:
              "A reproducible verification note separates executed checks from proposed follow-up. A test on one browser says nothing about another browser's accessibility tree.",
            example: "Checked: Chrome keyboard / Pending: screen reader",
            exercise:
              "Write a verification note with one limitation and a concrete next check.",
            choice: "Name the untested environment",
            trap: "Declare all platforms covered",
            version: 1,
          },
        ],
      },
    ],
  },
  {
    id: "git",
    title: "Git and review",
    goal: "Keep a focused diff through several rounds of review.",
    topics: ["Git", "Pull request revision", "GitHub"],
    difficulty: "Beginner",
    practice: "practice-6",
    version: 1,
    units: [
      {
        id: "git-1",
        title: "Inspect the workspace",
        version: 1,
        lessons: [
          {
            id: "git-1-1",
            title: "Locate your branch",
            concept:
              "A working tree can contain edits that belong to a different task. Inspect the branch and tracked changes before starting work. A clean index alone does not rule out untracked files.",
            example: "git status --short --branch",
            exercise:
              "Sketch the output for a modified guide and a new example. Identify which belongs in the patch.",
            choice: "Inspect tracked and new files",
            trap: "Assume a clean index means no local files",
            version: 1,
          },
          {
            id: "git-1-2",
            title: "Compare staged edits",
            concept:
              "The index is the proposed commit. For tracked files, a plain diff compares your working tree with that index. Untracked file contents are excluded. A cached diff compares staged content with the last commit in a normal existing repository.",
            example: "git diff --cached",
            exercise:
              "Draw the two comparisons after staging a paragraph and then editing it again.",
            choice: "Review the staged diff",
            trap: "Rely on the unstaged diff alone",
            version: 1,
          },
        ],
      },
      {
        id: "git-2",
        title: "Shape a branch",
        version: 1,
        lessons: [
          {
            id: "git-2-1",
            title: "Choose a base",
            concept:
              "A branch names a line of work. Starting on an unrelated feature brings its commits into the proposed comparison and obscures the fix. Confirm the intended base with the project guide. The example creates and switches to a new branch at the current commit. Treat it as a diagram in this exercise and leave your working tree unchanged.",
            example: "git switch -c fix/menu-focus",
            exercise:
              "Draw a branch from the release line and another from main. Which targets a maintenance release?",
            choice: "Check the intended target branch",
            trap: "Always start from the last feature",
            version: 1,
          },
          {
            id: "git-2-2",
            title: "Separate concerns",
            concept:
              "A reviewer can reason about a behavioral fix more easily when unrelated formatting is absent. Inspect hunks separately, especially in files that contain both changes.",
            example: "git diff --stat",
            exercise:
              "Split a renamed helper and a bug fix into reviewable units and justify the order.",
            choice: "Isolate unrelated formatting",
            trap: "Mix in a repository-wide rename",
            version: 1,
          },
        ],
      },
      {
        id: "git-3",
        title: "Respond to feedback",
        version: 1,
        lessons: [
          {
            id: "git-3-1",
            title: "Track the revision",
            concept:
              "A review refers to a particular patch. Keeping the same pull request and linking the follow-up preserves discussion while making it clear which version a test covers.",
            example: "PR 42 / rev 1 → changes requested → rev 2",
            exercise:
              "Write a reply linking the changed assertion with the original concern.",
            choice: "Retain the review thread",
            trap: "Discard prior review history",
            version: 1,
          },
          {
            id: "git-3-2",
            title: "Read check status",
            concept:
              "An earlier green run can describe a different commit. Match the check revision to the latest proposed change before treating the result as evidence.",
            example: "head: d32 / checks: a10",
            exercise:
              "Explain what a reviewer still needs when the latest change touches a test fixture.",
            choice: "Match checks to the current revision",
            trap: "Transfer the old result automatically",
            version: 1,
          },
        ],
      },
    ],
  },
  {
    id: "ui",
    title: "Accessible interfaces",
    goal: "Design a keyboard path through a small interactive component.",
    topics: ["React", "Accessibility", "JavaScript", "CSS"],
    difficulty: "Beginner",
    practice: "practice-9",
    version: 1,
    units: [
      {
        id: "ui-1",
        title: "Name the action",
        version: 1,
        lessons: [
          {
            id: "ui-1-1",
            title: "Use native controls",
            concept:
              "A button already communicates activation and supports keyboard input. A clickable generic container needs extra focus and keyboard behavior. Explicitly set the type inside a form.",
            example: '<button type="button">Preview</button>',
            exercise:
              "Explain what happens if the form treats Preview as its submit button.",
            choice: "Use a native button for an action",
            trap: "Use a clickable span without a role",
            version: 1,
          },
          {
            id: "ui-1-2",
            title: "Label an input",
            concept:
              "A visible label with a matching identifier gives a persistent name after typing. A placeholder disappears and often contains an example rather than the field's purpose.",
            example: '<label for="topic">Topic</label><input id="topic">',
            exercise:
              "Add a short hint and describe how to associate it using aria-describedby.",
            choice: "Keep a persistent label",
            trap: "Depend on placeholder text",
            version: 1,
          },
        ],
      },
      {
        id: "ui-2",
        title: "Keep focus visible",
        version: 1,
        lessons: [
          {
            id: "ui-2-1",
            title: "Trace keyboard order",
            concept:
              "Sequential focus normally follows document order. Visual rearrangement can make focus jump across a layout. Put controls in a meaningful reading order before styling the grid.",
            example: "Search → Filters → Results",
            exercise:
              "Sketch the order on a narrow screen and compare it with the source order.",
            choice: "Align source order with reading order",
            trap: "Assign large positive tabindex values",
            version: 1,
          },
          {
            id: "ui-2-2",
            title: "Restore focus",
            concept:
              "When a dialog closes its active element disappears. Capture the opener and return focus if it remains available. Otherwise select the next logical control.",
            example: "if (opener.isConnected) opener.focus()",
            exercise:
              "Choose a destination after a dialog removes the item that opened it.",
            choice: "Provide a logical fallback",
            trap: "Always focus the document body",
            version: 1,
          },
        ],
      },
      {
        id: "ui-3",
        title: "Explain state",
        version: 1,
        lessons: [
          {
            id: "ui-3-1",
            title: "Announce updates",
            concept:
              "A status region can announce completion without stealing focus. Mount it before changing the text and keep the message short so repeated updates stay intelligible.",
            example: '<p role="status">Draft saved</p>',
            exercise:
              "Plan an announcement for a failed save that preserves the user's input.",
            choice: "Keep feedback near the action",
            trap: "Move focus on every keystroke",
            version: 1,
          },
          {
            id: "ui-3-2",
            title: "Reduce motion",
            concept:
              "A transition should help the user follow a state change. With motion reduced, the final state must still identify the selection in text or markup.",
            example:
              "@media (prefers-reduced-motion: reduce) { .step { animation: none } }",
            exercise:
              "Replace a moving checkmark with text and verify the selection remains apparent.",
            choice: "Keep a static status label",
            trap: "Use animation as the only status cue",
            version: 1,
          },
        ],
      },
    ],
  },
  {
    id: "test",
    title: "Testing and CI",
    goal: "Turn a regression report into a test that explains failure.",
    topics: ["Testing", "Testing skills", "TypeScript", "CI"],
    difficulty: "Beginner",
    practice: "practice-11",
    version: 1,
    units: [
      {
        id: "test-1",
        title: "Choose the boundary",
        version: 1,
        lessons: [
          {
            id: "test-1-1",
            title: "Start with behavior",
            concept:
              "A test that mirrors internal loops can fail on harmless refactors. Select an observable contract and a small fixture that distinguishes the broken behavior from the intended one.",
            example: 'expect(retry(request).headers.tag).toBe("a")',
            exercise:
              "Write a negative case for a request without a tag. What output should stay absent?",
            choice: "Assert the observable result",
            trap: "Assert every internal loop counter",
            version: 1,
          },
          {
            id: "test-1-2",
            title: "Partition inputs",
            concept:
              "Neighboring inputs often expose a comparison error. For an inclusive cutoff, a case at the boundary distinguishes greater-than from greater-than-or-equal.",
            example: "limit 5 → try 4, 5, 6",
            exercise:
              "Predict which cases should pass when the maximum accepted length is five.",
            choice: "Include the exact limit",
            trap: "Only use values far from the limit",
            version: 1,
          },
        ],
      },
      {
        id: "test-2",
        title: "Control variation",
        version: 1,
        lessons: [
          {
            id: "test-2-1",
            title: "Fix the clock",
            concept:
              "Real time may advance between setup and assertion. Supply time as a parameter and compare instants in a common unit so the equality case is reproducible.",
            example: "const expired = (now, end) => now >= end",
            exercise:
              "Write three examples around a deadline using integer milliseconds.",
            choice: "Inject a known time",
            trap: "Wait an arbitrary interval",
            version: 1,
          },
          {
            id: "test-2-2",
            title: "Isolate fixtures",
            concept:
              "A shared object mutated in one test can change another test's starting conditions. Construct fresh nested values so running tests in a different order yields the same observations.",
            example: "const make = () => ({ tags: [] })",
            exercise:
              "Show why a shallow copy of an object containing an array can still share changes.",
            choice: "Create fresh nested data",
            trap: "Share a mutable array across tests",
            version: 1,
          },
        ],
      },
      {
        id: "test-3",
        title: "Read a failed run",
        version: 1,
        lessons: [
          {
            id: "test-3-1",
            title: "Find the first signal",
            concept:
              "Later failures often cascade from one missing prerequisite. Identify the first failed step and compare the expected and actual output before editing assertions.",
            example: "install ✓ → compile ✕ → tests skipped",
            exercise:
              "Explain what this run can establish about test behavior.",
            choice: "Inspect the first failing stage",
            trap: "Count skipped tests as successful",
            version: 1,
          },
          {
            id: "test-3-2",
            title: "Verify a repair",
            concept:
              "A regression test should distinguish versions. Confirm the old behavior fails the new assertion and the changed behavior passes under the same conditions.",
            example: "baseline: fail / candidate: pass / control: pass",
            exercise:
              "Describe a control that would catch a patch returning a constant.",
            choice: "Compare both versions on the same fixture",
            trap: "Change the fixture between versions",
            version: 1,
          },
        ],
      },
    ],
  },
];
