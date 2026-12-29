"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import EssayRichEditor from "@/components/admin/EssayRichEditor";
import { DropzoneUploader as BaseDropzoneUploader } from "@/components/DropZoneUploader";

const DropzoneUploader = BaseDropzoneUploader as React.ComponentType<
  React.ComponentProps<typeof BaseDropzoneUploader> & {
    onClear?: () => void;
  }
>;

import {
  clearSavedDraft,
  getDraftSnapshot,
  getServerDraftSnapshot,
  hasMeaningfulDraft,
  subscribeDraft,
  writeDraft,
  type EssayDraft,
} from "@/lib/essay-draft-store";
import type { MediaAsset } from "@/types/media";
import {
  useCreateWordMutation,
  useUpdateWordMutation,
  useWordQuery,
  type WordPublishStatus,
  type WordRecord,
} from "@/hooks/use-words";

interface EssayComposerDialogProps {
  mode: "create" | "edit";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  essayId?: string | null;
  canPublishOrDelete: boolean;
}

interface EditorFormValues {
  title: string;
  slug: string;
  status: WordPublishStatus;
  excerpt: string;
  content: string;
  coverId: string | null;
  coverImageUrl: string | null;
  coverImageKey: string | null;
  coverAltText: string | null;
}

const INPUT_BASE =
  "w-full rounded-2xl border border-rule/90 bg-paper px-4 text-ink shadow-2xs transition-all duration-200 hover:border-ink/40 focus:border-accent/60 focus:bg-paper-subtle/35 focus:shadow-sm focus:ring-2 focus:ring-accent/20 focus:outline-none";

const TEXTAREA_BASE =
  "w-full rounded-2xl border border-rule/90 bg-paper px-4 py-3 text-xs leading-relaxed text-ink shadow-2xs transition-all duration-200 hover:border-ink/40 focus:border-accent/60 focus:bg-paper-subtle/35 focus:shadow-sm focus:ring-2 focus:ring-accent/20 focus:outline-none";

const FOOTER_CLASS =
  "sticky bottom-0 z-10 shrink-0 border-t border-rule/80 bg-paper/95 px-6 py-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.12)] backdrop-blur-sm sm:justify-between sm:px-8";

function extractCoverFields(record: WordRecord): {
  coverId: string | null;
  url: string | null;
  key: string | null;
  altText: string | null;
} {
  const r = record as WordRecord & {
    coverId?: string | null;
    coverImageUrl?: string | null;
    coverImageKey?: string | null;
    cover?: {
      id?: string | null;
      url?: string | null;
      altText?: string | null;
    } | null;
  };

  const url = r.cover?.url ?? r.coverImageUrl ?? null;
  const coverId = r.cover?.id ?? r.coverId ?? null;
  const altText = r.cover?.altText ?? null;
  const key = r.coverImageKey ?? coverId ?? url;

  return { coverId, url, key, altText };
}

function toMediaAsset(
  url: string | null | undefined,
  key: string | null | undefined,
): MediaAsset | null {
  if (!url) return null;
  const isCloudinary = url.includes("res.cloudinary.com");
  return {
    provider: isCloudinary ? "cloudinary" : "r2",
    key: key ?? url,
    url,
    id: null,
    altText: null,
    credit: null,
    focalPoint: null,
    mimeType: null,
    sizeBytes: null,
    // provider: "cloudinary",
    // key: "",
    // url: ""
  };
}

function CreateEssayForm({
  canPublishOrDelete,
  onClose,
}: {
  canPublishOrDelete: boolean;
  onClose: () => void;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const createWord = useCreateWordMutation();

  const draft = useSyncExternalStore(
    subscribeDraft,
    getDraftSnapshot,
    getServerDraftSnapshot,
  );
  const hasSavedDraft = hasMeaningfulDraft(draft);

  const draftCoverAsset = useMemo(
    () => toMediaAsset(draft.coverImageUrl, draft.coverImageKey),
    [draft.coverImageUrl, draft.coverImageKey],
  );

  function updateDraft(updater: (prev: EssayDraft) => EssayDraft) {
    writeDraft(updater(getDraftSnapshot()));
  }

  function handleCoverUploaded(asset: MediaAsset) {
    updateDraft((prev) => ({
      ...prev,
      coverImageUrl: asset.url,
      coverImageKey: asset.key,
    }));
  }

  function handleCoverCleared() {
    updateDraft((prev) => ({
      ...prev,
      coverImageUrl: null,
      coverImageKey: null,
    }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const title = draft.title.trim();
    if (!title) {
      setFormError("Title is required.");
      return;
    }

    const status: WordPublishStatus =
      canPublishOrDelete && draft.status === "PUBLISHED"
        ? "PUBLISHED"
        : "DRAFT";

    createWord.mutate(
      {
        title,
        slug: draft.slug.trim() || null,
        status,
        excerpt: draft.excerpt.trim() || null,
        bodyMarkdown: draft.content.trim() || "<p></p>",
        coverId: null,
        coverUrl: draft.coverImageUrl ?? null,
        coverAltText: draft.coverImageUrl ? title : null,
      },
      {
        onSuccess: () => {
          clearSavedDraft();
          onClose();
        },
        onError: (err) => setFormError(err.message || "Failed to save essay."),
      },
    );
  }

  return (
    <form
      id="new-essay-form"
      onSubmit={handleSubmit}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-8">
        {formError && (
          <p className="rounded-2xl border border-red-300/80 bg-red-50 px-4 py-2.5 text-xs text-red-800 shadow-xs">
            {formError}
          </p>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="create-title"
            className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
          >
            Title *
          </label>
          <input
            id="create-title"
            name="title"
            required
            value={draft.title}
            onChange={(e) =>
              updateDraft((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="Title Of Essay"
            className={`${INPUT_BASE} h-11 font-serif text-base`}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="create-slug"
              className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
            >
              Slug (optional)
            </label>
            <input
              id="create-slug"
              name="slug"
              value={draft.slug}
              onChange={(e) =>
                updateDraft((prev) => ({ ...prev, slug: e.target.value }))
              }
              placeholder="auto-generated-from-title"
              className={`${INPUT_BASE} h-10 font-mono text-xs`}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="create-status"
              className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
            >
              Initial Status
            </label>
            <select
              id="create-status"
              name="status"
              value={canPublishOrDelete ? draft.status : "DRAFT"}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  status:
                    canPublishOrDelete && e.target.value === "PUBLISHED"
                      ? "PUBLISHED"
                      : "DRAFT",
                }))
              }
              className={`${INPUT_BASE} h-10 font-mono text-xs uppercase`}
            >
              <option value="DRAFT">Draft</option>
              {canPublishOrDelete && (
                <option value="PUBLISHED">Published</option>
              )}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            Cover Image (Cloudinary)
          </span>
          <div className="rounded-2xl border border-rule/80 bg-paper-subtle/30 p-3">
            <DropzoneUploader
              initialAsset={draftCoverAsset}
              onUploaded={handleCoverUploaded}
              onClear={handleCoverCleared}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="create-excerpt"
            className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
          >
            Excerpt
          </label>
          <textarea
            id="create-excerpt"
            name="excerpt"
            rows={2}
            value={draft.excerpt}
            onChange={(e) =>
              updateDraft((prev) => ({ ...prev, excerpt: e.target.value }))
            }
            placeholder="A brief overview for cards and previews."
            className={TEXTAREA_BASE}
          />
        </div>

        <div className="space-y-1.5">
          <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            Body
          </span>
          <div className="overflow-hidden rounded-2xl border border-rule/80">
            <EssayRichEditor
              value={draft.content}
              onChange={(html) =>
                updateDraft((prev) => ({ ...prev, content: html }))
              }
              onClearDraft={hasSavedDraft ? clearSavedDraft : undefined}
            />
          </div>
        </div>
      </div>

      <DialogFooter className={FOOTER_CLASS}>
        <span className="hidden rounded-full bg-paper-subtle px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted sm:inline-flex">
          {hasSavedDraft ? "Draft stored in browser" : "No unsaved draft"}
        </span>

        <div className="flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-9 cursor-pointer rounded-full border-rule/90 px-5 font-mono text-[10px] uppercase tracking-[0.16em] shadow-2xs transition-all duration-200 hover:border-ink/40 hover:bg-paper-subtle/60 active:scale-[0.99]"
          >
            Close
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={createWord.isPending}
            className="h-9 cursor-pointer rounded-full bg-accent px-6 font-mono text-[10px] uppercase tracking-[0.16em] text-paper shadow-sm transition-all duration-200 hover:bg-accent-hover hover:shadow-md active:scale-[0.99] disabled:opacity-60"
          >
            {createWord.isPending ? "Saving..." : "Save Essay"}
          </Button>
        </div>
      </DialogFooter>
    </form>
  );
}

function EditEssayForm({
  record,
  canPublishOrDelete,
  onClose,
}: {
  record: WordRecord;
  canPublishOrDelete: boolean;
  onClose: () => void;
}) {
  const initialCover = extractCoverFields(record);

  const [values, setValues] = useState<EditorFormValues>({
    title: record.title,
    slug: record.slug,
    status: record.status,
    excerpt: record.excerpt ?? "",
    content: record.bodyMarkdown ?? "<p></p>",
    coverId: initialCover.coverId,
    coverImageUrl: initialCover.url,
    coverImageKey: initialCover.key,
    coverAltText: initialCover.altText,
  });
  const [error, setError] = useState<string | null>(null);
  const updateWord = useUpdateWordMutation();

  const coverAsset = useMemo(
    () => toMediaAsset(values.coverImageUrl, values.coverImageKey),
    [values.coverImageUrl, values.coverImageKey],
  );

  function handleCoverUploaded(asset: MediaAsset) {
    setValues((prev) => ({
      ...prev,
      coverId: null,
      coverImageUrl: asset.url,
      coverImageKey: asset.key,
      coverAltText: prev.coverAltText ?? prev.title.trim(),
    }));
  }

  function handleCoverCleared() {
    setValues((prev) => ({
      ...prev,
      coverId: null,
      coverImageUrl: null,
      coverImageKey: null,
      coverAltText: null,
    }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const title = values.title.trim();
    if (!title) {
      setError("Title is required.");
      return;
    }

    const nextStatus: WordPublishStatus =
      !canPublishOrDelete && values.status === "PUBLISHED"
        ? "DRAFT"
        : values.status;

    updateWord.mutate(
      {
        id: record.id,
        title,
        slug: values.slug.trim() || undefined,
        status: nextStatus,
        excerpt: values.excerpt.trim() || null,
        bodyMarkdown: values.content.trim() || "<p></p>",
        coverId: values.coverImageUrl ? values.coverId : null,
        coverUrl: values.coverImageUrl,
        coverAltText: values.coverImageUrl
          ? (values.coverAltText ?? title)
          : null,
      },
      {
        onSuccess: () => onClose(),
        onError: (err) => setError(err.message || "Failed to update essay."),
      },
    );
  }

  return (
    <form
      id="edit-essay-form"
      onSubmit={handleSubmit}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-8">
        {error && (
          <p className="rounded-2xl border border-red-300/80 bg-red-50 px-4 py-2.5 text-xs text-red-800 shadow-xs">
            {error}
          </p>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="edit-title"
            className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
          >
            Title *
          </label>
          <input
            id="edit-title"
            required
            value={values.title}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="Title Of Essay"
            className={`${INPUT_BASE} h-11 font-serif text-base`}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="edit-slug"
              className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
            >
              Slug
            </label>
            <input
              id="edit-slug"
              value={values.slug}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, slug: e.target.value }))
              }
              placeholder="auto-generated-from-title"
              className={`${INPUT_BASE} h-10 font-mono text-xs`}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="edit-status"
              className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
            >
              Status
            </label>
            <select
              id="edit-status"
              value={values.status}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  status: e.target.value as WordPublishStatus,
                }))
              }
              className={`${INPUT_BASE} h-10 font-mono text-xs uppercase`}
            >
              <option value="DRAFT">Draft</option>
              <option value="FACT_CHECKED">Fact Checked</option>
              {canPublishOrDelete && (
                <>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </>
              )}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            Cover Image (Cloudinary)
          </span>
          <div className="rounded-2xl border border-rule/80 bg-paper-subtle/30 p-3">
            <DropzoneUploader
              initialAsset={coverAsset}
              onUploaded={handleCoverUploaded}
              onClear={handleCoverCleared}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="edit-excerpt"
            className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
          >
            Excerpt
          </label>
          <textarea
            id="edit-excerpt"
            rows={2}
            value={values.excerpt}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, excerpt: e.target.value }))
            }
            placeholder="A brief overview for cards and previews."
            className={TEXTAREA_BASE}
          />
        </div>

        <div className="space-y-1.5">
          <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            Body
          </span>
          <div className="overflow-hidden rounded-2xl border border-rule/80">
            <EssayRichEditor
              value={values.content}
              onChange={(html) =>
                setValues((prev) => ({ ...prev, content: html }))
              }
            />
          </div>
        </div>
      </div>

      <DialogFooter className={FOOTER_CLASS}>
        <span className="hidden rounded-full bg-paper-subtle px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted sm:inline-flex">
          Editing archived record
        </span>

        <div className="flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-9 cursor-pointer rounded-full border-rule/90 px-5 font-mono text-[10px] uppercase tracking-[0.16em] shadow-2xs transition-all duration-200 hover:border-ink/40 hover:bg-paper-subtle/60 active:scale-[0.99]"
          >
            Close
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={updateWord.isPending}
            className="h-9 cursor-pointer rounded-full! bg-accent px-6 font-mono text-[10px] uppercase tracking-[0.16em] text-paper shadow-sm transition-all duration-200 hover:bg-accent-hover hover:shadow-md active:scale-[0.99] disabled:opacity-60"
          >
            {updateWord.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogFooter>
    </form>
  );
}

export default function EssayComposerDialog({
  mode,
  open,
  onOpenChange,
  essayId,
  canPublishOrDelete,
}: EssayComposerDialogProps) {
  const draft = useSyncExternalStore(
    subscribeDraft,
    getDraftSnapshot,
    getServerDraftSnapshot,
  );
  const hasSavedDraft = hasMeaningfulDraft(draft);

  const {
    data: record,
    isLoading,
    error,
  } = useWordQuery(essayId ?? "", "admin", {
    enabled: open && mode === "edit" && Boolean(essayId),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] w-[90vw] max-w-5xl flex-col overflow-hidden rounded-3xl! border border-rule bg-paper p-0 text-ink shadow-2xl shadow-black/15 duration-700 ease-in-out data-open:duration-700 data-closed:duration-500 sm:max-w-5xl">
        <DialogHeader className="shrink-0 border-b border-rule/80 bg-paper-subtle/50 px-6 py-5 text-left sm:px-8">
          <div className="flex items-center justify-between gap-4 pr-6">
            <div>
              <DialogTitle className="font-serif text-2xl font-normal tracking-tight text-ink sm:text-3xl">
                {mode === "edit"
                  ? "Edit Essay"
                  : hasSavedDraft
                    ? "Resume Essay"
                    : "New Essay"}
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs text-ink-muted">
                {mode === "edit"
                  ? "Edit this draft or essay using the rich text editor."
                  : "Your work is saved locally as you type, closing this dialog won't lose your draft."}
              </DialogDescription>
            </div>
            {mode === "create" && hasSavedDraft && (
              <span className="shrink-0 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
                Auto-Saved
              </span>
            )}
          </div>
        </DialogHeader>

        {mode === "create" ? (
          <CreateEssayForm
            canPublishOrDelete={canPublishOrDelete}
            onClose={() => onOpenChange(false)}
          />
        ) : error ? (
          <div className="px-8 py-10">
            <p className="rounded-2xl border border-red-300/80 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error instanceof Error
                ? error.message
                : "Failed to load saved draft."}
            </p>
          </div>
        ) : isLoading || !record ? (
          <div className="space-y-4 px-8 py-12">
            <div className="h-11 animate-pulse rounded-2xl bg-paper-subtle" />
            <div className="h-44 animate-pulse rounded-2xl bg-paper-subtle/70" />
          </div>
        ) : (
          <EditEssayForm
            key={record.id}
            record={record}
            canPublishOrDelete={canPublishOrDelete}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
