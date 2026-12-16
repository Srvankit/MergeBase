import type { Opportunity } from "./marketplace";
export const edition = 1;
export type Lesson = {
  id: string;
  title: string;
  concept: string;
  example: string;
  exercise: string;
  choice: string;
  trap: string;
  version: number;
};
export type Unit = {
  id: string;
  title: string;
  lessons: Lesson[];
  version: number;
};
export type Path = {
  id: string;
  title: string;
  goal: string;
  difficulty: string;
  topics: string[];
  units: Unit[];
  version: number;
  practice: string;
};
export type Challenge = Extract<Opportunity, { kind: "practice" }> & {
  version: number;
  scenario: string;
  signal: string;
  decoy: string;
  path: string;
};
export interface LearningCatalogue {
  paths: Path[];
  units: Unit[];
  lessons: Lesson[];
  challenges: Challenge[];
}
export type Question = {
  id: string;
  prompt: string;
  kind: "single" | "multiple" | "boolean";
  options: string[];
  points: number;
  lesson: string;
};
export type Answers = Record<string, string[]>;
export type Response = {
  notes: string;
  sample: string;
  checked: boolean;
  choice: string;
  url: string;
};
export type Action =
  | {
      type: "enroll" | "begin" | "complete" | "save" | "start" | "quiz";
      id: string;
    }
  | { type: "submit"; id: string; response: Response }
  | { type: "draft" | "grade"; id: string; answers: Answers };
export type Entry = {
  at: number;
  action: Action;
  version: number;
  owner: string;
  ref: string;
};
export type Attempt = {
  version: number;
  ref: string;
  id: string;
  started: number;
  answers: Answers;
  ended?: number;
  result?: Result;
};
export type Result = {
  earned: number;
  possible: number;
  pass: boolean;
  details: { id: string; correct: boolean; why: string; expected: string[] }[];
};
export type Submission = {
  version: number;
  id: string;
  ref: string;
  previous?: string;
  at: number;
  response: Response;
  met: boolean;
};
export type State = {
  entries: Entry[];
  enrolled: string[];
  started: string[];
  complete: string[];
  saved: string[];
  practice: string[];
  submissions: Submission[];
  attempts: Attempt[];
};
export type LearningSummary = {
  version: number;
  paths: string[];
  modules: number;
  passed: number;
  practice: number;
};
export type LearningView = {
  state: State;
  bookmarks: string[];
  skills: string[];
  opportunities: Opportunity[];
};
export interface LearningService {
  read(): LearningView;
  apply(action: Action, version: number): LearningView;
}
export class LearningError extends Error {
  readonly code = "learning";
}
