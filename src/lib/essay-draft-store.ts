export interface EssayDraft {
  title: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED";
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  coverImageKey: string | null;
  coverAltText: string | null;
}

const ESSAY_DRAFT_KEY = "archive-desk:essay-draft:v2";
const LEGACY_ESSAY_DRAFT_KEY = "archive-desk:essay-draft:v1";

export const EMPTY_DRAFT: EssayDraft = {
  title: "",
  slug: "",
  status: "DRAFT",
  excerpt: "",
  content: "",
  coverImageUrl: null,
  coverImageKey: null,
  coverAltText: null,
};

const EMPTY_DRAFT_JSON = JSON.stringify(EMPTY_DRAFT);
let cachedDraftJson: string | null = null;
let cachedDraftValue: EssayDraft = EMPTY_DRAFT;
const draftListeners = new Set<() => void>();

function normalizeDraft(parsed: Partial<EssayDraft>): EssayDraft {
  return {
    title: typeof parsed.title === "string" ? parsed.title : "",
    slug: typeof parsed.slug === "string" ? parsed.slug : "",
    status: parsed.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
    excerpt: typeof parsed.excerpt === "string" ? parsed.excerpt : "",
    content: typeof parsed.content === "string" ? parsed.content : "",
    coverImageUrl:
      typeof parsed.coverImageUrl === "string" && parsed.coverImageUrl.trim()
        ? parsed.coverImageUrl
        : null,
    coverImageKey:
      typeof parsed.coverImageKey === "string" && parsed.coverImageKey.trim()
        ? parsed.coverImageKey
        : null,
    coverAltText:
      typeof parsed.coverAltText === "string" && parsed.coverAltText.trim()
        ? parsed.coverAltText
        : null,
  };
}

export function subscribeDraft(listener: () => void) {
  draftListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === ESSAY_DRAFT_KEY || event.key === LEGACY_ESSAY_DRAFT_KEY) {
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
    let raw = window.localStorage.getItem(ESSAY_DRAFT_KEY);

    if (!raw) {
      const legacyRaw = window.localStorage.getItem(LEGACY_ESSAY_DRAFT_KEY);
      if (legacyRaw) {
        const migrated = normalizeDraft(
          JSON.parse(legacyRaw) as Partial<EssayDraft>,
        );
        const serialized = JSON.stringify(migrated);
        window.localStorage.setItem(ESSAY_DRAFT_KEY, serialized);
        window.localStorage.removeItem(LEGACY_ESSAY_DRAFT_KEY);
        raw = serialized;
      } else {
        raw = EMPTY_DRAFT_JSON;
      }
    }

    if (raw === cachedDraftJson) return cachedDraftValue;

    const parsed = JSON.parse(raw) as Partial<EssayDraft>;
    cachedDraftJson = raw;
    cachedDraftValue = normalizeDraft(parsed);
    return cachedDraftValue;
  } catch {
    return EMPTY_DRAFT;
  }
}

export function getServerDraftSnapshot(): EssayDraft {
  return EMPTY_DRAFT;
}

export function writeDraft(next: EssayDraft) {
  const normalized = normalizeDraft(next);
  try {
    const serialized = JSON.stringify(normalized);
    window.localStorage.setItem(ESSAY_DRAFT_KEY, serialized);
    window.localStorage.removeItem(LEGACY_ESSAY_DRAFT_KEY);
    cachedDraftJson = serialized;
    cachedDraftValue = normalized;
  } catch {
    // ignore quota errors
  }
  draftListeners.forEach((listener) => listener());
}

export function clearSavedDraft() {
  try {
    window.localStorage.removeItem(ESSAY_DRAFT_KEY);
    window.localStorage.removeItem(LEGACY_ESSAY_DRAFT_KEY);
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
    Boolean(draft.coverImageUrl?.trim()) ||
    (draft.content.trim().length > 0 && draft.content !== "<p></p>")
  );
}
