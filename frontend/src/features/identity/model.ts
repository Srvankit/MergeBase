import {
  roles,
  type Role,
  type Progress,
  type Stage,
  type Session,
  type Access,
} from "../../services/contracts/identity.ts";
import { validPublication } from "../../services/contracts/profile.ts";
import { levels } from "../../services/contracts/marketplace.ts";
export const objectives = [
  "Earn through contributions",
  "Build a portfolio",
  "Learn technologies",
  "Gain experience",
  "Fund development",
  "Improve maintenance",
  "Discover talent",
];
export const interests = [
  "Bug fixes",
  "Documentation",
  "Testing",
  "Performance",
  "Accessibility",
  "New features",
];
export const experience = [
  "Exploring open source",
  "Occasional contributor",
  "Regular contributor",
  "Project lead",
];
export const groups = {
  Languages: ["TypeScript", "JavaScript", "Go", "Rust", "Python", "Java"],
  Frontend: ["React", "Next.js", "Vue", "CSS", "Accessibility"],
  Backend: [
    "Node.js",
    "Tokio",
    "FastAPI",
    "Spring Boot",
    "Django",
    "gRPC",
    "HTTP",
  ],
  Databases: ["PostgreSQL", "SQLite", "Redis", "Storage"],
  DevOps: ["Docker", "CI/CD", "Kubernetes"],
  Cloud: ["AWS", "Azure", "Google Cloud"],
  Testing: ["Playwright", "Vitest", "Unit testing"],
  Tooling: ["Git", "CLI", "Tracing", "CSV"],
  "Open source": ["Documentation", "Code review", "Issue triage"],
};
export const skills = Object.values(groups).flat();
export const skillLimit = 12;
export const roleInfo: Record<
  Role,
  {
    intro: string;
    path: string;
    action: string;
    questions: Record<string, readonly string[]>;
  }
> = {
  Hunter: {
    intro: "Find funded work and build a contribution record.",
    path: "/marketplace?category=funded",
    action: "Explore bounties",
    questions: {
      "Preferred difficulty": levels,
      "Learn by": ["Reading patches", "Guided practice", "Pairing"],
    },
  },
  Funder: {
    intro: "Support the open-source work you depend on.",
    path: "/bounties/create",
    action: "Draft a bounty",
    questions: {
      "Funding goal": [
        "Fix a blocker",
        "Improve reliability",
        "Grow a project",
      ],
      "Project category": ["Libraries", "Infrastructure", "Applications"],
      "Funding as": ["Individual", "Organization"],
      "Funding preference": ["One issue", "Ongoing maintenance"],
    },
  },
  Maintainer: {
    intro: "Organize repository work and review changes.",
    path: "/marketplace?category=discover",
    action: "Explore public issues",
    questions: {
      "Management focus": [
        "Issue triage",
        "Contributor support",
        "Release planning",
      ],
      "Project category": ["Libraries", "Infrastructure", "Applications"],
      "Review style": ["Async notes", "Paired walkthrough", "Checklist"],
    },
  },
  Learner: {
    intro: "Practice with realistic engineering challenges.",
    path: "/marketplace?category=practice",
    action: "Preview practice",
    questions: {
      "Learning goal": ["First contribution", "Testing skills", "Debugging"],
      "Practice focus": ["Testing", "Debugging", "Documentation"],
    },
  },
  Company: {
    intro: "Explore consent-based discovery. Organization access is separate.",
    path: "/business",
    action: "For companies",
    questions: {
      "Discovery goal": [
        "Find contributors",
        "Explore expertise",
        "Build a team",
      ],
      "Hiring interest": ["Frontend", "Backend", "Platform", "Full stack"],
    },
  },
};
export function stages(p: Progress): Stage[] {
  return [
    "Welcome",
    "Roles",
    "GitHub",
    "Profile",
    "Skills",
    ...roles.filter((r) => p.roles.includes(r)),
    "Preferences",
    "Review",
  ];
}
export const initial = (name: string, handle: string): Progress => ({
  name,
  handle,
  bio: "",
  link: "",
  headline: "",
  experience: experience[0]!,
  objectives: [],
  roles: [],
  interests: [],
  skills: [],
  company: "",
  answers: {},
  active: null,
  notifications: false,
  visible: false,
  recruiters: false,
  stage: "Welcome",
  complete: false,
});
export function sessionReturn(raw: string, session: Session) {
  const route = safeReturn(raw);
  if (!route.startsWith("/workspace/learner")) return route;
  if (
    session.state !== "active" ||
    session.account.profile.active !== "Learner" ||
    !session.account.grants.includes("workspace")
  )
    return "/workspace";
  if (
    route.startsWith("/workspace/learner/results/") &&
    (!route.startsWith(
      "/workspace/learner/results/" + session.account.id + "-event-",
    ) ||
      !/-event-[1-9]\d*$/.test(route))
  )
    return "/workspace";
  return route;
}
export function safeReturn(raw: string | null) {
  if (
    raw &&
    /^\/workspace\/(?:notifications|settings(?:\/(?:account|profile|appearance|accessibility|notifications|communication|privacy|connections|security|sessions|data))?)$/.test(
      raw,
    )
  )
    return raw;
  if (
    raw &&
    raw.length <= 160 &&
    !/[^a-z0-9/-]/.test(raw) &&
    /^(?:\/learn(?:\/(?:catalogue|skills|paths|(?:paths|modules|lessons)\/[a-z0-9-]+))?|\/practice|\/workspace\/learner(?:\/(?:continue|progress|achievements|readiness|skills|saved|paths|practice|assessments|(?:paths|modules|lessons|assessments|practice|results)\/[a-z0-9-]+))?)$/.test(
      raw,
    )
  )
    return raw;
  if (
    raw &&
    /^\/workspace\/maintainer(?:\/(?:repositories|consent|issues|reviews|bounties|history)(?:\/[a-z0-9-]{1,90})?|\/(?:analytics|reliability|contributors|integrations|trust|pull-requests))?$/.test(
      raw,
    )
  )
    return raw;
  if (!raw || raw.length > 160 || /[^a-zA-Z0-9/?=\-]/.test(raw))
    return "/workspace";
  if (
    /^\/workspace\/funder(?:\/(?:bounties(?:\/[a-zA-Z0-9-]{1,80})?|transactions(?:\/[a-zA-Z0-9-]{1,90})?|funding|drafts|participants|consent|settlements|refunds|disputes|analytics|reports|requests|cancellation))?$/.test(
      raw,
    )
  )
    return raw;
  if (
    /^\/workspace\/company(?:\/(?:organization|verification|members|onboarding|talent|compare|shortlist|collections|pipeline|interests|opportunities|analytics|activity|trials|evaluation)(?:\/[a-z0-9-]+)?)?$/.test(
      raw,
    ) ||
    /^\/workspace\/hunter(?:\/(?:interests|profile(?:\/privacy)?|passport|skills|achievements|portfolio|claims|queues|history|saved|reputation|earnings|settlements|contributions|submissions(?:\/(?:[ch]\d+-r\d+|new))?))?$/.test(
      raw,
    )
  )
    return raw;
  return /^(?:\/|\/workspace|\/marketplace(?:\?category=(?:funded|discover|requested|practice|saved|recent))?|\/bounties\/(?:create|drafts|funded-[1-9]\d{0,7})|\/issues\/discover-[1-9]\d{0,7}|\/requests\/(?:create|requested-[1-9]\d{0,7})|\/practice\/practice-[1-9]\d{0,7})$/.test(
    raw,
  )
    ? raw
    : "/workspace";
}
export function profileErrors(p: Progress) {
  const errors: Record<string, string> = {};
  if (p.name.trim().length < 2 || p.name.length > 50)
    errors.name = "Use 2–50 characters.";
  if (!/^[a-z][a-z0-9-]{2,23}$/.test(p.handle))
    errors.handle =
      "Start with a lowercase letter. Use 3–24 letters, digits or hyphens.";
  if (p.bio.length > 240) errors.bio = "Use up to 240 characters.";
  if (p.headline.length > 80) errors.headline = "Use up to 80 characters.";
  if (p.link) {
    try {
      const u = new URL(p.link);
      if (
        !/^https:\/\/[^/]/i.test(p.link) ||
        /[?#]|%(?:0[0-9a-f]|1[0-9a-f]|7f)/i.test(p.link) ||
        Array.from(p.link).some(
          (c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127,
        ) ||
        u.username ||
        u.password ||
        u.search ||
        u.hash ||
        p.link.length > 180 ||
        /[\\\s]/.test(p.link)
      )
        throw Error();
    } catch {
      errors.link =
        "Use a public HTTPS address without credentials, query or fragment.";
    }
  }
  return errors;
}
export function issue(p: Progress, s: Stage): string | undefined {
  if (s === "Welcome" && !p.objectives.length)
    return "Choose at least one objective.";
  if (s === "Roles" && !p.roles.length) return "Choose at least one role.";
  if (s === "Profile") return Object.values(profileErrors(p))[0];
  if (s === "Skills" && (!p.skills.length || p.skills.length > skillLimit))
    return "Choose 1–" + skillLimit + " skills.";
  if (s === "Company" && p.company.trim().length < 2)
    return "Enter a fictional organization name.";
  if (roles.includes(s as Role)) {
    for (const question of Object.keys(roleInfo[s as Role].questions))
      if (!p.answers[s + "." + question])
        return "Select a preference for " + question.toLowerCase() + ".";
  }
  if (s === "Preferences" && (!p.active || !p.roles.includes(p.active)))
    return "Choose your preferred workspace.";
}
export function firstMissing(p: Progress) {
  return stages(p).find((s) => issue(p, s));
}
const subset = (list: unknown, choices: readonly string[]) =>
  Array.isArray(list) &&
  new Set(list).size === list.length &&
  list.every((x) => choices.includes(x));
export function validProgress(p: Progress): boolean {
  if (
    !p ||
    typeof p !== "object" ||
    !subset(p.roles, roles) ||
    !subset(p.objectives, objectives) ||
    !subset(p.skills, skills) ||
    p.skills.length > skillLimit ||
    !subset(p.interests, interests)
  )
    return false;
  const template = initial("", "");
  if (
    (Object.hasOwn(p, "publication") && !validPublication(p.publication!)) ||
    Object.keys(p).length !==
      Object.keys(template).length + Number(Object.hasOwn(p, "publication")) ||
    !Object.keys(template).every((k) => Object.hasOwn(p, k))
  )
    return false;
  if (
    ![p.name, p.handle, p.bio, p.headline, p.link, p.company].every(
      (x) => typeof x === "string" && x.length <= 240,
    ) ||
    p.company.length > 60 ||
    !experience.includes(p.experience) ||
    ![p.visible, p.recruiters, p.notifications, p.complete].every(
      (x) => typeof x === "boolean",
    )
  )
    return false;
  if (
    !p.answers ||
    typeof p.answers !== "object" ||
    Array.isArray(p.answers) ||
    !(p.active === null || p.roles.includes(p.active)) ||
    !stages(p).includes(p.stage)
  )
    return false;
  return Object.entries(p.answers).every(([k, v]) =>
    roles.some((r) =>
      Object.entries(roleInfo[r].questions).some(
        ([q, opts]) => k === r + "." + q && opts.includes(v),
      ),
    ),
  );
}
export function access(s: Session, need: Access) {
  if (need === "public") return "allow";
  if (!("account" in s) || s.state === "restricted") return s.state;
  if (need === "session") return "allow";
  if (s.state === "incomplete") return "onboarding";
  return need === "onboarded" || s.account.grants.includes(need)
    ? "allow"
    : "restricted";
}
