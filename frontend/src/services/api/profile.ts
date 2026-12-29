import {
  choice,
  natural,
  record,
  requireValue,
  uuid,
  validator,
} from "./decode.ts";
import { command, exchange } from "./transport.ts";
import type { Scope } from "./scope.ts";
export const flags = [
  "learning",
  "milestones",
  "education",
  "bio",
  "interests",
  "skills",
  "history",
  "badges",
  "passport",
  "connection",
  "financial",
] as const;
export function text(value: unknown) {
  requireValue(typeof value === "string");
  return value;
}
export function list(value: unknown) {
  requireValue(Array.isArray(value));
  return value as unknown[];
}
export function bool(value: unknown) {
  requireValue(typeof value === "boolean");
  return value;
}
export function slug(value: unknown) {
  const id = text(value);
  requireValue(/^dev-[0-9a-f]{32}$/.test(id));
  return id;
}
export function developer(value: unknown) {
  const x = record(value);
  return {
    slug: slug(x.slug),
    name: text(x.name),
    headline: text(x.headline),
    bio: x.bio == null ? null : text(x.bio),
    passport: bool(x.passport),
    experience:
      x.repositoryExperience == null ? null : natural(x.repositoryExperience),
    dimensions:
      x.dimensions == null
        ? null
        : list(x.dimensions).map((item) => {
            const d = record(item);
            requireValue(d.score == null);
            return {
              name: text(d.name),
              count: natural(d.count),
              band: choice(d.sufficiency, [
                "Unrated",
                "Limited evidence",
                "Established evidence",
                "Extended evidence",
              ]),
            };
          }),
    work:
      x.work == null
        ? null
        : list(x.work).map((item) => {
            const w = record(item);
            return {
              title: text(w.title),
              repository: text(w.repository),
              at: text(w.at),
            };
          }),
    milestones: x.milestones == null ? null : list(x.milestones).map(text),
  };
}
export function card(scope: Scope, key: string, passport: boolean) {
  return exchange(scope, {
    operation: passport ? "passport" : "publicCard",
    path: "/developers/" + slug(key) + (passport ? "/passport" : ""),
    decode(body) {
      const data = developer(passport ? record(body).card : body);
      requireValue(data.slug === key && (!passport || data.passport));
      return data;
    },
  });
}
function owner(body: unknown, h: Headers) {
  const x = record(body),
    p = record(x.preferences),
    publication = record(p.publication);
  requireValue(publication.version === 1);
  return {
    data: developer(x.card),
    tag: validator(h.get("etag")),
    granted: bool(x.recruitmentGranted),
    version: natural(x.consentVersion),
    discoverable: bool(x.recruiters),
    prefs: {
      headline: text(p.headline),
      bio: text(p.bio),
      visible: bool(p.visible),
      publication: {
        version: 1,
        featured: list(publication.featured).map(uuid),
        ...Object.fromEntries(flags.map((f) => [f, bool(publication[f])])),
      } as Record<(typeof flags)[number], boolean> & {
        version: number;
        featured: string[];
      },
    },
  };
}
export function myProfile(scope: Scope) {
  return exchange(scope, {
    operation: "myProfile",
    path: "/me/profile",
    decode: owner,
  });
}
export function publish(
  scope: Scope,
  csrf: string,
  tag: string,
  prefs: ReturnType<typeof owner>["prefs"],
) {
  const path = "/me/profile";
  return exchange(scope, {
    operation: "publication",
    path,
    csrf,
    write: command("publication", path, prefs, tag),
    decode: owner,
  });
}
export function recruitment(
  scope: Scope,
  csrf: string,
  version: number,
  granted: boolean,
) {
  const path = "/me/recruitment";
  return exchange(scope, {
    operation: "discoverability",
    path,
    csrf,
    write: command(
      "discoverability",
      path,
      { granted, confirmed: true },
      '"' + natural(version) + '"',
    ),
    decode(body) {
      const x = record(body);
      requireValue(x.status === String(granted));
      return natural(x.version, 1);
    },
  });
}
