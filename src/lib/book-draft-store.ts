export type BookDraftStatus =
  | "DRAFT"
  | "FACT_CHECKED"
  | "PUBLISHED"
  | "ARCHIVED";

export interface BookDraft {
  title: string;
  subtitle: string;
  slug: string;
  synopsis: string;
  publisher: string;
  imprint: string;
  edition: string;
  isbn10: string;
  isbn13: string;
  pageCount: string;
  publishedDate: string;
  buyOrRefUrl: string;
  citationApa: string;
  citationChicago: string;
  sourceRef: string;
  verifierNote: string;
  status: BookDraftStatus;
  coverId: string | null;
  coverImageUrl: string | null;
  coverImageKey: string | null;
  coverAltText: string | null;
}

const BOOK_DRAFT_KEY = "archive-desk:book-draft:v1";

const VALID_STATUSES: ReadonlySet<BookDraftStatus> = new Set([
  "DRAFT",
  "FACT_CHECKED",
  "PUBLISHED",
  "ARCHIVED",
]);

export const EMPTY_BOOK_DRAFT: BookDraft = {
  title: "",
  subtitle: "",
  slug: "",
  synopsis: "",
  publisher: "",
  imprint: "",
  edition: "",
  isbn10: "",
  isbn13: "",
  pageCount: "",
  publishedDate: "",
  buyOrRefUrl: "",
  citationApa: "",
  citationChicago: "",
  sourceRef: "",
  verifierNote: "",
  status: "DRAFT",
  coverId: null,
  coverImageUrl: null,
  coverImageKey: null,
  coverAltText: null,
};

const EMPTY_BOOK_DRAFT_JSON = JSON.stringify(EMPTY_BOOK_DRAFT);
let cachedDraftJson: string | null = null;
let cachedDraftValue: BookDraft = EMPTY_BOOK_DRAFT;
const draftListeners = new Set<() => void>();

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asNullableTrimmedString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeBookDraft(parsed: Partial<BookDraft>): BookDraft {
  const rawStatus =
    typeof parsed.status === "string"
      ? (parsed.status.toUpperCase() as BookDraftStatus)
      : "DRAFT";

  return {
    title: asTrimmedString(parsed.title),
    subtitle: asTrimmedString(parsed.subtitle),
    slug: asTrimmedString(parsed.slug),
    synopsis: asTrimmedString(parsed.synopsis),
    publisher: asTrimmedString(parsed.publisher),
    imprint: asTrimmedString(parsed.imprint),
    edition: asTrimmedString(parsed.edition),
    isbn10: asTrimmedString(parsed.isbn10),
    isbn13: asTrimmedString(parsed.isbn13),
    pageCount: asTrimmedString(parsed.pageCount),
    publishedDate: asTrimmedString(parsed.publishedDate),
    buyOrRefUrl: asTrimmedString(parsed.buyOrRefUrl),
    citationApa: asTrimmedString(parsed.citationApa),
    citationChicago: asTrimmedString(parsed.citationChicago),
    sourceRef: asTrimmedString(parsed.sourceRef),
    verifierNote: asTrimmedString(parsed.verifierNote),
    status: VALID_STATUSES.has(rawStatus) ? rawStatus : "DRAFT",
    coverId: asNullableTrimmedString(parsed.coverId),
    coverImageUrl: asNullableTrimmedString(parsed.coverImageUrl),
    coverImageKey: asNullableTrimmedString(parsed.coverImageKey),
    coverAltText: asNullableTrimmedString(parsed.coverAltText),
  };
}

export function subscribeBookDraft(listener: () => void) {
  draftListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === BOOK_DRAFT_KEY) {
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

export function getBookDraftSnapshot(): BookDraft {
  try {
    const raw =
      window.localStorage.getItem(BOOK_DRAFT_KEY) ?? EMPTY_BOOK_DRAFT_JSON;
    if (raw === cachedDraftJson) return cachedDraftValue;

    const parsed = JSON.parse(raw) as Partial<BookDraft>;
    cachedDraftJson = raw;
    cachedDraftValue = normalizeBookDraft(parsed);
    return cachedDraftValue;
  } catch {
    return EMPTY_BOOK_DRAFT;
  }
}

export function getServerBookDraftSnapshot(): BookDraft {
  return EMPTY_BOOK_DRAFT;
}

export function writeBookDraft(next: BookDraft) {
  const normalized = normalizeBookDraft(next);
  try {
    const serialized = JSON.stringify(normalized);
    window.localStorage.setItem(BOOK_DRAFT_KEY, serialized);
    cachedDraftJson = serialized;
    cachedDraftValue = normalized;
  } catch {
    // ignore quota errors
  }
  draftListeners.forEach((listener) => listener());
}

export function clearSavedBookDraft() {
  try {
    window.localStorage.removeItem(BOOK_DRAFT_KEY);
  } catch {
    // ignore storage remove errors
  }
  cachedDraftJson = EMPTY_BOOK_DRAFT_JSON;
  cachedDraftValue = EMPTY_BOOK_DRAFT;
  draftListeners.forEach((listener) => listener());
}

export function hasMeaningfulBookDraft(draft: BookDraft): boolean {
  return (
    draft.title.trim().length > 0 ||
    draft.subtitle.trim().length > 0 ||
    draft.synopsis.trim().length > 0 ||
    draft.publisher.trim().length > 0 ||
    draft.isbn13.trim().length > 0 ||
    draft.isbn10.trim().length > 0 ||
    draft.buyOrRefUrl.trim().length > 0 ||
    Boolean(draft.coverImageUrl?.trim())
  );
}
