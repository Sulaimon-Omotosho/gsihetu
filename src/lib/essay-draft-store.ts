export interface EssayDraft {
  title: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED";
  excerpt: string;
  content: string;
}

const ESSAY_DRAFT_KEY = "archive-desk:essay-draft:v1";

export const EMPTY_DRAFT: EssayDraft = {
  title: "",
  slug: "",
  status: "DRAFT",
  excerpt: "",
  content: "",
};

const EMPTY_DRAFT_JSON = JSON.stringify(EMPTY_DRAFT);
let cachedDraftJson: string | null = null;
let cachedDraftValue: EssayDraft = EMPTY_DRAFT;
const draftListeners = new Set<() => void>();

export function subscribeDraft(listener: () => void) {
  draftListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === ESSAY_DRAFT_KEY) {
      cachedDraftJson = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    draftListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getDraftSnapshot(): EssayDraft {
  try {
    const raw =
      window.localStorage.getItem(ESSAY_DRAFT_KEY) ?? EMPTY_DRAFT_JSON;
    if (raw === cachedDraftJson) return cachedDraftValue;

    const parsed = JSON.parse(raw) as Partial<EssayDraft>;
    cachedDraftJson = raw;
    cachedDraftValue = {
      title: parsed.title ?? "",
      slug: parsed.slug ?? "",
      status: parsed.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
      excerpt: parsed.excerpt ?? "",
      content: parsed.content ?? "",
    };
    return cachedDraftValue;
  } catch {
    return EMPTY_DRAFT;
  }
}

export function getServerDraftSnapshot(): EssayDraft {
  return EMPTY_DRAFT;
}

export function writeDraft(next: EssayDraft) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(ESSAY_DRAFT_KEY, serialized);
    cachedDraftJson = serialized;
    cachedDraftValue = next;
  } catch {
    // ignore quota errors
  }
  draftListeners.forEach((listener) => listener());
}

export function clearSavedDraft() {
  try {
    window.localStorage.removeItem(ESSAY_DRAFT_KEY);
  } catch {
    // ignore storage remove errors
  }
  cachedDraftJson = EMPTY_DRAFT_JSON;
  cachedDraftValue = EMPTY_DRAFT;
  draftListeners.forEach((listener) => listener());
}

export function hasMeaningfulDraft(draft: EssayDraft): boolean {
  return (
    draft.title.trim().length > 0 ||
    draft.excerpt.trim().length > 0 ||
    (draft.content.trim().length > 0 && draft.content !== "<p></p>")
  );
}
