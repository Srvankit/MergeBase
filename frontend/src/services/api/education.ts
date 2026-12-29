import {
  choice,
  natural,
  record,
  requireValue,
  uuid,
  validator,
} from "./decode.ts";
import type { Scope } from "./scope.ts";
import { command, exchange } from "./transport.ts";

function progress(input: unknown) {
  const x = record(input);
  requireValue(
    typeof x.state === "string" &&
      /^(idle|enrolled|started|reported|draft|failed|passed|submitted|matched|complete|in-progress)(:(100|[0-9]{1,2}))?(:saved)?$/.test(
        x.state,
      ) &&
      Array.isArray(x.achievements),
  );
  const achievements = x.achievements.map((a) => {
    requireValue(typeof a === "string");
    return a;
  });
  const grade = x.grade === undefined ? null : natural(x.grade);
  requireValue(grade === null || grade <= 100);
  return {
    id: uuid(x.contentId),
    edition: natural(x.edition, 1),
    version: natural(x.version, 1),
    state: x.state,
    grade,
    achievements,
    diagnostic:
      x.diagnostic === undefined
        ? null
        : choice(x.diagnostic, ["unassessed", "retry", "matched"]),
  };
}
function lesson(input: unknown) {
  const x = record(input);
  requireValue(
    typeof x.title === "string" &&
      typeof x.body === "string" &&
      typeof x.slug === "string",
  );
  return {
    id: uuid(x.id),
    slug: x.slug,
    questions: x.kind === "assessment" ? questions(x.questions) : [],
    edition: natural(x.edition, 1),
    kind: choice(x.kind, [
      "path",
      "module",
      "lesson",
      "assessment",
      "practice",
    ]),
    title: x.title,
    body: x.body,
  };
}
export function learning(
  scope: Scope,
  privatePage: boolean,
  params: {
    cursor?: string;
    filter?: string;
    q?: string;
    sort?: "oldest" | "newest";
  } = {},
  signal?: AbortSignal,
) {
  const query = new URLSearchParams(params);
  return exchange(scope, {
    signal,
    operation: privatePage ? "progress" : "catalogue",
    path:
      (privatePage ? "/me/learning" : "/learning") +
      (query.size ? "?" + query : ""),
    decode(input, h) {
      const x = record(input);
      requireValue(Array.isArray(x.items) && x.items.length <= 20);
      const cursor = x.nextCursor;
      requireValue(
        cursor === undefined ||
          (typeof cursor === "string" && /^\d+\.\d+\.[\w-]{43}$/.test(cursor)),
      );
      return {
        items: privatePage ? x.items.map(progress) : x.items.map(lesson),
        cursor,
        tag: validator(h.get("etag")),
      };
    },
  });
}
export type Submission =
  | {
      operation: "learn";
      action: "enroll" | "begin" | "complete" | "save" | "start" | "quiz";
    }
  | {
      operation: "assess";
      action: "draft" | "grade";
      answers: Record<string, string[]>;
    }
  | {
      operation: "practice";
      notes: string;
      sample: string;
      choice: "" | "a" | "b";
      checked: boolean;
      url?: string;
    };
export function submitLearning(
  scope: Scope,
  csrf: string,
  contentId: string,
  edition: number,
  tag: string,
  submission: Submission,
) {
  const { operation, ...data } = submission;
  const path = {
    learn: "/me/learning",
    assess: "/me/assessments",
    practice: "/me/practice",
  }[operation];
  const write = command(
    operation,
    path,
    { ...data, contentId: uuid(contentId), edition: natural(edition, 1) },
    tag,
  );
  return exchange(scope, {
    operation,
    path,
    csrf,
    write,
    decode(input, h) {
      const item = progress(input);
      requireValue(item.id === contentId && item.edition === edition);
      return { item, tag: validator(h.get("etag")) };
    },
  });
}

function questions(value: unknown) {
  requireValue(Array.isArray(value) && value.length === 5);
  return value.map((row) => {
    const x = record(row);
    requireValue(
      typeof x.id === "string" &&
        typeof x.prompt === "string" &&
        Array.isArray(x.choices),
    );
    return {
      id: x.id,
      prompt: x.prompt,
      choices: x.choices.map((c) => {
        requireValue(typeof c === "string");
        return c;
      }),
    };
  });
}
export type Lesson = ReturnType<typeof lesson>;
export type Progress = ReturnType<typeof progress>;

// Catalogue and private progress have independent signed cursors and ordering.
export async function visibleProgress(
  scope: Scope,
  lessons: Pick<Lesson, "id" | "edition">[],
  practice: boolean,
  signal: AbortSignal,
) {
  const wanted = new Map(lessons.map((item) => [item.id, item.edition]));
  const found: Progress[] = [];
  const seen = new Set<string>();
  let cursor: string | undefined;
  const generation = scope.current();
  for (;;) {
    if (signal.aborted || generation !== scope.current())
      return { state: "obsolete" } as const;
    const result = await learning(
      scope,
      true,
      {
        ...(practice ? { filter: "kind=practice" } : {}),
        ...(cursor ? { cursor } : {}),
      },
      signal,
    );
    if (result.state !== "confirmed") return result;
    for (const item of result.value.items)
      if ("state" in item && wanted.get(item.id) === item.edition) {
        found.push(item);
        wanted.delete(item.id);
      }
    cursor = result.value.cursor;
    if (!cursor || !wanted.size)
      return {
        state: "confirmed",
        value: { items: found, tag: result.value.tag },
      } as const;
    if (seen.has(cursor) || seen.size >= 100)
      return { state: "unavailable" } as const;
    seen.add(cursor);
  }
}
