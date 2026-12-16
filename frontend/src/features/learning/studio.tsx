"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Application,
  type NavigationItem,
} from "@/components/layout/application";
import { AccountMenu } from "../identity/account";
import { AccessRequired } from "../identity/auth";
import { identity, useIdentity } from "../identity/session";
import type { Account } from "@/services/contracts/identity";
import { edition, type Action } from "@/services/contracts/learning";
import { createLearning } from "@/services/providers/mock-learning";
import { Context, root, useSchool, Roadmap, Jump } from "./shared";
import { catalogue } from "./engine";
import { Explore, Module, Reader } from "./explore";
import { Quiz, Result, Workshop } from "./checks";
import { Insights, Skills, Saved } from "./insights";
import "./learning.css";
const menu: [string, string, NavigationItem["icon"]][] = [
  ["", "Overview", "overview"],
  ["paths", "Learning paths", "claims"],
  ["continue", "Continue learning", "history"],
  ["practice", "Practice Arena", "work"],
  ["assessments", "Assessments", "reports"],
  ["progress", "Progress", "chart"],
  ["skills", "Skills", "discover"],
  ["achievements", "Achievements", "reputation"],
  ["saved", "Saved resources", "saved"],
  ["readiness", "Readiness", "consent"],
];
function Content({ path }: { path: string[] }) {
  const { privatePage, data } = useSchool(),
    [page = "", id] = path,
    { paths, units, challenges, lessons } = catalogue;
  const missing = (
    <>
      <h1>Resource unavailable</h1>
      <Jump to={privatePage ? root : "/learn"}>Back to learning</Jump>
    </>
  );
  if (path.length > 2) return missing;
  if (id) {
    const p = paths.find((x) => x.id === id),
      u = units.find((x) => x.id === id),
      l = lessons.find((x) => x.id === id),
      c = challenges.find((x) => x.id === id),
      a = data?.state.attempts.find((x) => x.ref === id);
    if (page === "paths" && p)
      return (
        <>
          <h1>Learning path</h1>
          <Roadmap p={p} />
        </>
      );
    if (page === "modules" && u) return <Module u={u} />;
    if (page === "lessons" && l) return <Reader lesson={l} />;
    if (privatePage && page === "assessments" && u) return <Quiz u={u} />;
    if (privatePage && page === "results" && a?.result) return <Result a={a} />;
    if (privatePage && page === "practice" && c) return <Workshop c={c} />;
    return missing;
  }
  if (page === "practice") return <Explore practice />;
  if (page === "skills" || (privatePage && page === "readiness"))
    return <Skills ready={page === "readiness"} />;
  if (page === "paths" || (!privatePage && ["", "catalogue"].includes(page)))
    return <Explore home={!page} />;
  if (privatePage && page === "saved") return <Saved />;
  if (privatePage && menu.some(([slug]) => page === slug))
    return <Insights page={page} />;
  return missing;
}
function Private({ account, path }: { account: Account; path: string[] }) {
  const [initial] = useState(() => {
    try {
      const service = createLearning(
        localStorage,
        identity,
        process.env.NODE_ENV === "development",
      );
      return { service, data: service.read() };
    } catch {
      return null;
    }
  });
  const [data, set] = useState(initial?.data),
    [message, say] = useState("");
  function send(a: Action) {
    try {
      const view = initial!.service.apply(a, edition);
      set(view);
      say("Saved locally");
      return view;
    } catch (e) {
      say((e as Error).message);
    }
  }
  const navigation: NavigationItem[] = menu.map(([slug, label, icon]) => ({
    label,
    icon,
    href: root + (slug ? "/" + slug : ""),
    active: (path[0] ?? "") === slug,
  }));
  navigation.push({ label: "Workspace", icon: "settings", href: "/workspace" });
  return (
    <Application
      navigation={navigation}
      trail={["Learner", path[0] ?? "Overview"]}
      identity={account.profile.name}
      accountMenu={<AccountMenu compact />}
      notifications={<p>Learning is simulated on this device.</p>}
      account={[]}
      commands={navigation.map((x) => ({
        label: x.label,
        run: () => location.assign(x.href!),
      }))}
    >
      <Context.Provider
        value={{ profile: account.profile, privatePage: true, data, send }}
      >
        <div className="lc">
          {message && (
            <div
              role={message === "Saved locally" ? "status" : "alert"}
              className="lc-status"
            >
              {message}
              {message !== "Saved locally" && (
                <button onClick={() => location.reload()}> Reload</button>
              )}
            </div>
          )}
          {data ? (
            <Content path={path} />
          ) : (
            <>
              <h1>Learning history unavailable</h1>
              <p>
                Check storage or restore your records. No progress has been
                replaced.
              </p>
              <button onClick={() => location.reload()}>Retry</button>
            </>
          )}
        </div>
      </Context.Provider>
    </Application>
  );
}
export function Studio({
  path,
  workspace,
}: {
  path: string[];
  workspace: boolean;
}) {
  const session = useIdentity();
  if (!workspace)
    return (
      <div className="wrap lc py-8">
        <nav className="row" aria-label="Learning">
          <Link href="/learn">Learning Centre</Link>
          <Link href="/learn/catalogue">Catalogue</Link>
          <Link href="/learn/skills">Skills</Link>
          <Link href="/practice">Practice Arena</Link>
          <Link href={root}>My workspace ↗</Link>
        </nav>
        <Content path={path} />
      </div>
    );
  if (
    session.state !== "active" ||
    !session.account.grants.includes("workspace")
  )
    return (
      <AccessRequired session={session} target={[root, ...path].join("/")} />
    );
  if (session.account.profile.active !== "Learner")
    return (
      <div className="wrap lc py-8">
        <h1>Learner workspace required</h1>
        <Jump to="/workspace">Switch role</Jump>
      </div>
    );
  return (
    <Private key={session.account.id} account={session.account} path={path} />
  );
}
