export const journey = [
  [
    "Discover",
    "Find a project you care about",
    "Read the issue, explore the repository and check whether a reward exists.",
  ],
  [
    "Learn",
    "Understand the project",
    "Study its contribution guide, local setup and review conventions.",
  ],
  [
    "Practice",
    "Try a smaller change",
    "Work through a guided exercise before touching a live codebase.",
  ],
  [
    "Contribute",
    "Open a pull request",
    "Include a test, explain your approach and respond to maintainer feedback.",
  ],
  [
    "Earn",
    "Follow a funded task",
    "An eligible contribution can lead to a reward after acceptance and settlement review.",
  ],
  [
    "Build reputation",
    "Keep the evidence",
    "Connect reviewed changes to the skills you used.",
  ],
  [
    "Get hired",
    "Choose who can find you",
    "Opt into discovery by teams looking for those skills. Hiring decisions stay with each team.",
  ],
];
export const workflow = [
  [
    "Discover",
    "Read the issue, scope and acceptance criteria. Check whether the opportunity has funding.",
  ],
  [
    "Claim",
    "Check eligibility and capacity. A place in the queue is separate from an active claim.",
  ],
  ["Submit PR", "Link the pull request and include reproducible tests."],
  [
    "Verify",
    "Simulated checks inspect the submission. Verification alone cannot establish acceptance.",
  ],
  [
    "Review",
    "An authorized repository maintainer reviews the proposed change.",
  ],
  [
    "Revise",
    "Address requested changes. Earlier attempts stay in the history.",
  ],
  [
    "Accept",
    "Technical acceptance records the review outcome. Payment remains undecided.",
  ],
  [
    "Resolve winner",
    "An independent decision identifies an eligible winner. The first submission has no automatic priority.",
  ],
  [
    "Authorize",
    "A separate settlement decision is required. Authorization alone records no completed payout.",
  ],
  [
    "Payout",
    "Only a supported completion record counts as paid. This walkthrough moves no money.",
  ],
] as const;
export const modes = [
  [
    "Open Race",
    "Multiple contributors may work in parallel. Reviewers compare eligible submissions against the brief.",
  ],
  [
    "Exclusive Assignment",
    "One contributor holds the active assignment. Other developers can see that the task is taken.",
  ],
  [
    "Limited Competition",
    "A capped group works in parallel. Check the available slots before joining.",
  ],
];
export const categories = [
  [
    "Funded",
    "Confirmed funds and verified maintainer consent are required for activation.",
  ],
  [
    "Discover",
    "Explore an open issue without a paid claim or promised reward.",
  ],
  [
    "Requested",
    "The community has asked for funding. A request carries no payment commitment.",
  ],
  [
    "Practice",
    "Build skills in a guided environment. Practice credit stays separate from paid history.",
  ],
];
export const finance = [
  "Funding confirmed",
  "Bounty activated",
  "Contribution eligible",
  "Maintainer acceptance",
  "Settlement review",
  "Authorized payout",
];
export const roadmap = [
  [
    "Now",
    "Interactive preview",
    "Explore sample issues, compare participation rules and inspect a contribution passport.",
  ],
  [
    "Initial release planned",
    "Contribution marketplace",
    "Issue discovery, maintainer consent, funded tasks and a sandbox for settlement testing.",
  ],
  [
    "Next",
    "Learning and reputation",
    "Guided practice, reviewed contribution records and developer passports.",
  ],
  [
    "Long term",
    "Talent and teams",
    "Opt-in talent discovery, paid trials and private company workspaces.",
  ],
];
export const faq = [
  [
    "What is MergeBase?",
    "MergeBase is a planned platform where developers can find open-source issues, learn by contributing and build a record of reviewed work.",
  ],
  [
    "How do funded and unfunded issues differ?",
    "Only an active funded bounty can offer a paid claim. An ordinary issue or a community funding request has no guaranteed reward.",
  ],
  [
    "How does competition work?",
    "Open Race allows parallel attempts. Exclusive Assignment reserves one place. Limited Competition caps the group. Submission order alone never decides the winner.",
  ],
  [
    "How will contributions be verified?",
    "The planned review connects a GitHub identity, repository, issue and pull request, then checks the submission against the brief and maintainer decision.",
  ],
  [
    "Who authorizes a reward?",
    "A merged pull request can enter settlement review. Eligibility, maintainer acceptance and applicable review controls must pass before a single final settlement can be authorized.",
  ],
  [
    "Can beginners participate?",
    "Yes. The planned learning paths and practice issues start with the basics. Training achievements remain separate from paid work.",
  ],
  [
    "Can I use AI-assisted tools?",
    "Yes, subject to the repository’s policies and quality requirements. You remain responsible for understanding, testing and explaining the change.",
  ],
  [
    "Is everything available today?",
    "Today you can explore this interactive preview. Accounts, live opportunities, GitHub verification, payments, courses and recruitment are planned.",
  ],
];
