"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { identity } from "../identity/session";
import { marketplace } from "./service";
import { parseQuery, serialize, updateQuery } from "./query";
import { localLibrary, recordView, toggleSaved } from "./library";
import type { Library, Query, Results } from "@/services/contracts/marketplace";
// Native history writes do not emit popstate. Notify subscribers in the same
// event so controlled inputs reflect the URL before the next paint.
const changeEvent = "mergebase:market-query";
function subscribe(notify: () => void) {
  window.addEventListener(changeEvent, notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener(changeEvent, notify);
    window.removeEventListener("popstate", notify);
  };
}
function writeQuery(value: string, replace = false) {
  if (replace) window.history.replaceState(null, "", "?" + value);
  else window.history.pushState(null, "", "?" + value);
  window.dispatchEvent(new Event(changeEvent));
}
const snapshot = () => window.location.search.slice(1);
const serverSnapshot = () => "";

const development = process.env.NODE_ENV === "development";
export type Change = (patch: Partial<Query>) => void;
export function useMarket() {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const query = useMemo(
    () => parseQuery(raw, marketplace.options, development),
    [raw],
  );
  const [currentSession] = useState(() => identity.capture());
  const [library, store] = useState<Library>();
  const [response, setResponse] = useState<{
    data?: Results;
    failed?: boolean;
  }>({});
  const [attempt, retry] = useState(0);
  const [notice, announce] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => announce(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    void Promise.resolve().then(() => store(localLibrary.read()));
  }, []);
  useEffect(() => {
    if (!library || raw !== snapshot()) return;
    const collection = library;
    let current = true;
    async function run() {
      try {
        if (query.demo === "error") throw new Error("Demo failure");
        const result = await marketplace.browse(query, collection);
        if (!current || raw !== snapshot()) return;
        const canonical = serialize({ ...query, page: result.page });
        if (canonical !== raw) writeQuery(canonical, true);
        setResponse({ data: result });
      } catch {
        if (current) setResponse({ failed: true });
      }
    }
    void run();
    return () => {
      current = false;
    };
  }, [query, library, raw, attempt]);
  const change: Change = (patch) => {
    const latest = parseQuery(
      window.location.search,
      marketplace.options,
      development,
    );
    const next = serialize(
      updateQuery(latest, patch, marketplace.options, development),
    );
    if (next !== window.location.search.slice(1)) writeQuery(next);
  };
  const persist = useCallback(
    (next: Library, message: string) => {
      store(next);
      announce(
        message +
          (currentSession() && localLibrary.write(next)
            ? ""
            : " Storage unavailable. Changes last only for this session."),
      );
    },
    [currentSession],
  );
  const save = useCallback(
    (id: string) => {
      if (library)
        persist(
          toggleSaved(library, id),
          library.saved.includes(id)
            ? "Removed from saved."
            : "Saved on this device.",
        );
    },
    [library, persist],
  );
  const preview = useCallback(
    (id: string) => {
      if (library) persist(recordView(library, id), "");
    },
    [library, persist],
  );
  function switchView(view: Library["view"]) {
    if (library) {
      persist({ ...library, view }, "");
      change({ view, page: query.page });
    }
  }
  return {
    query,
    library,
    data: response.data,
    failed: response.failed,
    view: query.view ?? library?.view ?? "grid",
    notice,
    change,
    save,
    preview,
    switchView,
    clearRecent: () =>
      library && persist({ ...library, recent: [] }, "History cleared."),
    recover: () => {
      setResponse({});
      change({ demo: undefined });
      retry((x) => x + 1);
    },
  };
}
