// Edition 1 ordering is part of the definition. Catalogue sorting must not change an existing attempt.
export const variant: Readonly<Record<string, number>> = {
  "open-1": 0,
  "open-2": 1,
  "open-3": 2,
  "git-1": 3,
  "git-2": 0,
  "git-3": 1,
  "ui-1": 2,
  "ui-2": 3,
  "ui-3": 0,
  "test-1": 1,
  "test-2": 2,
  "test-3": 3,
  "debug-1": 0,
  "debug-2": 1,
  "debug-3": 2,
  "api-1": 3,
  "api-2": 0,
  "api-3": 1,
  "data-1": 2,
  "data-2": 3,
  "data-3": 0,
  "docs-1": 1,
  "docs-2": 2,
  "docs-3": 3,
};
// Applied scenarios keyed by stable module identifier. The last field is the expected observation.
export const cases: Record<string, [string, string, string]> = {
  "open-1": [
    "A menu opens by keyboard but closes on every key. Which control exposes the overreach?",
    "Repeat Escape",
    "Press ArrowDown",
  ],
  "open-2": [
    "Which comparison better isolates the browser as a cause of focus loss?",
    "Two runs with different inputs and browsers",
    "The same steps and revision across two browsers",
  ],
  "open-3": [
    "The patch has only been tried with a mouse. What belongs in the handoff?",
    "Keyboard support confirmed",
    "Keyboard check pending",
  ],
  "git-1": [
    "A new file is untracked. Where should you look first?",
    "Only the cached diff",
    "Short status with branch information",
  ],
  "git-2": [
    "A formatting-only edit drowns out a fix. What helps a reviewer?",
    "Add another broad rename",
    "Separate the formatting change",
  ],
  "git-3": [
    "Revision 3 passed, but the pull request now points to revision 4. What is unknown?",
    "The status of revision 3",
    "Whether checks pass on revision 4",
  ],
  "ui-1": [
    "A search field has a hint but no name after typing. What should persist?",
    "A new placeholder",
    "An associated label",
  ],
  "ui-2": [
    "The opener was removed. What should receive focus after dismissal?",
    "A detached node",
    "A logical surviving neighbor",
  ],
  "ui-3": [
    "A progress animation is disabled. What still communicates completion?",
    "An empty reserved space",
    "A visible completion message",
  ],
  "test-1": [
    "The largest permitted length is 10. Which input distinguishes a length < 10 check from length ≤ 10?",
    "Length 9",
    "Length 10",
  ],
  "test-2": [
    "Two tests mutate a shared nested list. Which setup avoids leaks?",
    "Copy the outer object only",
    "Construct a fresh list for each test",
  ],
  "test-3": [
    "Compilation failed before tests began. How should the tests be reported?",
    "Passed",
    "Not run",
  ],
  "debug-1": [
    "A reduced fixture now raises a different error. What needs checking?",
    "Whether the new error is shorter",
    "Whether the original symptom still occurs",
  ],
  "debug-2": [
    "A parser receives 10 rows and emits 10. The filter emits none. Where do you look next?",
    "The input file extension",
    "Filter conditions",
  ],
  "debug-3": [
    "A fix changed two settings. Which comparison helps isolate causality?",
    "Change both again",
    "Hold one fixed and vary the other",
  ],
  "api-1": [
    "The contract requires items to be an array. Which response is a valid empty result?",
    "An object with no items field",
    "An object with items set to []",
  ],
  "api-2": [
    "The initial call failed and both permitted retries failed. How many calls occurred?",
    "Two",
    "Three",
  ],
  "api-3": [
    "A search term changed before the first request returned. Which result should render?",
    "The oldest response",
    "The response for the current term",
  ],
  "data-1": [
    "Only 2 and 8 were measured alongside a missing value. What is the observed mean?",
    "3.33",
    "5",
  ],
  "data-2": [
    "The last cursor is (7, 4). Which listed pair is strictly later in ascending order?",
    "The same pair (7, 4)",
    "(7, 5)",
  ],
  "data-3": [
    "Row 4 fails validation after row 2 was skipped. Which input row needs correction?",
    "Row 3",
    "Row 4",
  ],
  "docs-1": [
    "Which example lets someone reproduce a truncation bug?",
    "A vague report about formatting",
    "An input and expected line count",
  ],
  "docs-2": [
    "Which claim can a Chrome-only verification support?",
    "All rendering engines work",
    "The observed Chrome result",
  ],
  "docs-3": [
    "The current guide describes a removed option. What helps users on older versions?",
    "Erase the older behavior without a note",
    "Mark which release changed the option",
  ],
};
