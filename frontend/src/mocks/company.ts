import type { Tenant, Organization } from "../services/contracts/company";
export const blankOrganization: Organization = {
  name: "",
  industry: "",
  size: "",
  region: "",
  website: "",
  technology: "",
  goals: "",
  sponsorship: "",
  published: false,
};
function demo(name: string) {
  return {
    ...blankOrganization,
    name,
    industry: "Developer infrastructure",
    size: "11–50",
    technology: "TypeScript, tooling and testing",
    goals: "Meet open source contributors",
    sponsorship: "Support accessible tooling",
  };
}
export const tenants: Tenant[] = [
  {
    id: "orbit",
    label: "Orbit Systems",
    members: { studio: "Owner", ada: "Viewer" },
    status: "Verified demo",
    profile: demo("Orbit Systems"),
  },
  {
    id: "harbor",
    label: "Harbor",
    members: { studio: "Owner" },
    status: "Not started",
  },
  {
    id: "grove",
    label: "Grove Labs",
    members: { ada: "Owner", lin: "Recruiter" },
    status: "Verified demo",
    profile: demo("Grove Labs"),
  },
  {
    id: "relay",
    label: "Relay",
    members: { studio: "Recruiter" },
    status: "Pending",
  },
  {
    id: "flux",
    label: "Flux",
    members: { studio: "Owner" },
    status: "Unsuccessful",
  },
  {
    id: "field",
    label: "Field",
    members: { studio: "Viewer" },
    status: "Restricted",
  },
];
export const trial = {
  title: "Make keyboard focus persistent",
  objective: "Restore focus after dismissing a nested command palette.",
  deliverables: "A targeted patch, keyboard tests and a short trade-off note.",
  duration: "4 hours · illustrative USD 320",
  review:
    "A designated engineer would check scope, correctness, accessibility and test coverage with the developer.",
};
