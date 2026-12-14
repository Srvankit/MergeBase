import type {
  Library,
  LibraryService,
} from "../../services/contracts/marketplace";
export const storageKey = "mergebase.marketplace.v1";
export const emptyLibrary: Library = { saved: [], recent: [], view: "grid" };
function clean(list: unknown, limit: number) {
  if (!Array.isArray(list)) return [];
  return [
    ...new Set(
      list.filter(
        (id): id is string =>
          typeof id === "string" &&
          /^(funded|discover|practice|requested)-[1-9]\d{0,7}$/.test(id),
      ),
    ),
  ].slice(0, limit);
}
export function parseLibrary(raw: string | null): Library {
  try {
    const data = JSON.parse(raw ?? "{}");
    return {
      saved: clean(data.saved, 120),
      recent: clean(data.recent, 10),
      view: data.view === "list" ? "list" : "grid",
    };
  } catch {
    return emptyLibrary;
  }
}
export function recordView(library: Library, id: string): Library {
  return { ...library, recent: clean([id, ...library.recent], 10) };
}
export function toggleSaved(library: Library, id: string): Library {
  return {
    ...library,
    saved: library.saved.includes(id)
      ? library.saved.filter((x) => x !== id)
      : [id, ...library.saved],
  };
}
export const localLibrary: LibraryService = {
  read() {
    try {
      return parseLibrary(localStorage.getItem(storageKey));
    } catch {
      return emptyLibrary;
    }
  },
  write(value) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};
