"use client";

import { useEffect, useState } from "react";
import { ExternalLink, ImagePlus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropzoneUploader } from "@/components/DropZoneUploader";
import {
  useCreatePressMutation,
  useUpdatePressMutation,
  type PressEntry,
  type PressPublishStatus,
  type PressTypeValue,
} from "@/hooks/use-press";
import { getYouTubeId, PRESS_INPUT, toDateInput } from "@/lib/press-helpers";
import type { MediaAsset } from "@/types/media";

interface PressDrawerFormProps {
  open: boolean;
  editingItem: PressEntry | null;
  defaultType: PressTypeValue;
  onClose: () => void;
}

function resolveYouTubeId(rawUrl: string): string | null {
  const fromHelper = getYouTubeId(rawUrl);
  if (fromHelper) return fromHelper;

  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    }
    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com"
    ) {
      const v = parsed.searchParams.get("v");
      if (v) return v;
      const match = parsed.pathname.match(
        /^\/(?:embed|shorts|live|v)\/([^/?#]+)/,
      );
      return match?.[1] ?? null;
    }
  } catch {
    return null;
  }

  return null;
}

export function PressDrawerForm(props: PressDrawerFormProps) {
  const key = `${props.open ? "open" : "closed"}:${props.editingItem?.id ?? "new"}:${props.defaultType}`;

  return <PressDrawerFormInner key={key} {...props} />;
}

function PressDrawerFormInner({
  open,
  editingItem,
  defaultType,
  onClose,
}: PressDrawerFormProps) {
  const createPress = useCreatePressMutation();
  const updatePress = useUpdatePressMutation();

  const [type, setType] = useState<PressTypeValue>(
    editingItem?.type ?? defaultType,
  );
  const [status, setStatus] = useState<PressPublishStatus>(
    (editingItem?.status as PressPublishStatus) || "PUBLISHED",
  );
  const [title, setTitle] = useState(editingItem?.title ?? "");
  const [url, setUrl] = useState(editingItem?.url ?? "");
  const [outlet, setOutlet] = useState(editingItem?.outlet ?? "");
  const [publishedDate, setPublishedDate] = useState(
    editingItem ? toDateInput(editingItem.publishedDate) : "",
  );
  const [topic, setTopic] = useState(editingItem?.topic ?? "");
  const [durationSec, setDurationSec] = useState(
    editingItem?.durationSec ? String(editingItem.durationSec) : "",
  );
  const [summary, setSummary] = useState(editingItem?.summary ?? "");
  const [sourceRef, setSourceRef] = useState(editingItem?.sourceRef ?? "");
  const [verifierNote, setVerifierNote] = useState(
    editingItem?.verifierNote ?? "",
  );
  const [citationApa, setCitationApa] = useState(
    editingItem?.citationApa ?? "",
  );
  const [citationChicago, setCitationChicago] = useState(
    editingItem?.citationChicago ?? "",
  );
  const [isFeatured, setIsFeatured] = useState(
    editingItem?.isFeatured ?? false,
  );

  const [thumbnailId, setThumbnailId] = useState<string | null>(
    editingItem?.thumbnailId ?? editingItem?.thumbnail?.id ?? null,
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    editingItem?.thumbnail?.url ?? editingItem?.thumbnailUrl ?? "",
  );
  const [thumbnailAlt, setThumbnailAlt] = useState(
    editingItem?.thumbnail?.altText ?? "",
  );
  const [thumbnailCredit, setThumbnailCredit] = useState(
    editingItem?.thumbnail?.credit ?? "",
  );
  const [thumbnailFocalPoint, setThumbnailFocalPoint] = useState(
    editingItem?.thumbnail?.focalPoint || "object-top",
  );
  const [thumbnailMimeType, setThumbnailMimeType] = useState<string | null>(
    null,
  );
  const [thumbnailSizeBytes, setThumbnailSizeBytes] = useState<number | null>(
    null,
  );
  const [fallbackQuality, setFallbackQuality] = useState<
    "hqdefault" | "mqdefault"
  >("hqdefault");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const isSaving = createPress.isPending || updatePress.isPending;
  const previewYtId = type === "VIDEO" ? resolveYouTubeId(url) : null;
  const youtubeFallbackUrl = previewYtId
    ? `https://img.youtube.com/vi/${previewYtId}/${fallbackQuality}.jpg`
    : null;

  const initialDropzoneAsset: MediaAsset | null = thumbnailUrl
    ? ({
        id: thumbnailId ?? "",
        url: thumbnailUrl,
        altText: thumbnailAlt || title || "Press thumbnail",
        credit: thumbnailCredit || null,
        focalPoint: thumbnailFocalPoint || "object-top",
        mimeType: thumbnailMimeType,
        sizeBytes: thumbnailSizeBytes,
      } as unknown as MediaAsset)
    : null;

  function handleUploaded(asset: MediaAsset) {
    setError(null);
    setThumbnailId(asset.id ?? null);
    setThumbnailUrl(asset.url);
    if (asset.altText) setThumbnailAlt(asset.altText);
    if (asset.credit) setThumbnailCredit(asset.credit);
    if (asset.focalPoint) setThumbnailFocalPoint(asset.focalPoint);
    setThumbnailMimeType(asset.mimeType ?? null);
    setThumbnailSizeBytes(asset.sizeBytes ?? null);
  }

  function handleClearThumbnail() {
    setThumbnailId(null);
    setThumbnailUrl("");
    setThumbnailAlt("");
    setThumbnailCredit("");
    setThumbnailFocalPoint("object-top");
    setThumbnailMimeType(null);
    setThumbnailSizeBytes(null);
  }

  function handleApplyYouTubeFallback() {
    if (!youtubeFallbackUrl) return;
    setThumbnailId(null);
    setThumbnailUrl(youtubeFallbackUrl);
    setThumbnailFocalPoint("object-center");
    setThumbnailMimeType("image/jpeg");
    setThumbnailSizeBytes(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const cleanThumbUrl = thumbnailUrl.trim();
    const isUsingYouTubeFallback =
      !cleanThumbUrl && Boolean(youtubeFallbackUrl);
    const effectiveThumbUrl = cleanThumbUrl || youtubeFallbackUrl;

    const payload = {
      type,
      status,
      title: title.trim(),
      url: url.trim(),
      outlet: outlet.trim(),
      publishedDate: publishedDate || null,
      durationSec: type === "VIDEO" && durationSec ? Number(durationSec) : null,
      topic: topic.trim() || null,
      summary: summary.trim() || null,
      sourceRef: sourceRef.trim() || null,
      verifierNote: verifierNote.trim() || null,
      citationApa: citationApa.trim() || null,
      citationChicago: citationChicago.trim() || null,
      isFeatured,
      thumbnailId: cleanThumbUrl ? thumbnailId : null,
      thumbnail: effectiveThumbUrl
        ? {
            url: effectiveThumbUrl,
            altText: thumbnailAlt.trim() || title.trim() || "Press thumbnail",
            credit: thumbnailCredit.trim() || null,
            focalPoint: isUsingYouTubeFallback
              ? "object-center"
              : thumbnailFocalPoint || "object-top",
            mimeType: isUsingYouTubeFallback ? "image/jpeg" : thumbnailMimeType,
            sizeBytes: isUsingYouTubeFallback ? null : thumbnailSizeBytes,
          }
        : null,
    };

    const callbacks = {
      onSuccess: onClose,
      onError: (err: Error) => setError(err.message),
    };

    if (editingItem) {
      updatePress.mutate({ id: editingItem.id, ...payload }, callbacks);
    } else {
      createPress.mutate(payload, callbacks);
    }
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-500 ease-in-out ${
        open
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
      role="dialog"
      aria-modal={open}
      aria-hidden={!open}
      aria-labelledby="press-drawer-title"
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />
      <div
        className={`relative flex h-full w-full max-w-lg flex-col rounded-l-3xl border-l border-rule bg-paper shadow-2xl transition-transform duration-500 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-rule/80 bg-paper-subtle/40 px-6 py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              Syndication Desk
            </p>
            <h3 id="press-drawer-title" className="font-serif text-xl text-ink">
              {editingItem ? "Edit Press Link" : "Add Press Link"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-2 text-ink-muted hover:bg-paper-subtle hover:text-ink"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6"
        >
          <div className="space-y-4">
            {error && (
              <p className="rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-800">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                value={type}
                onChange={(e) =>
                  setType(e.target.value === "VIDEO" ? "VIDEO" : "ARTICLE")
                }
                aria-label="Format"
                className={`${PRESS_INPUT} font-mono uppercase`}
              >
                <option value="ARTICLE">Online Article</option>
                <option value="VIDEO">Video / Broadcast</option>
              </select>

              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as PressPublishStatus)
                }
                aria-label="Status"
                className={`${PRESS_INPUT} font-mono uppercase`}
              >
                <option value="DRAFT">Draft</option>
                <option value="FACT_CHECKED">Fact Checked</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Headline / Title *"
              className={`${PRESS_INPUT} font-serif text-base`}
            />

            <div className="relative">
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://..."
                className={`${PRESS_INPUT} pr-9 font-mono`}
              />
              <ExternalLink className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            </div>

            {/* DropzoneUploader + MediaAsset Metadata */}
            <div className="space-y-3 rounded-2xl border border-rule/80 bg-paper-subtle/35 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ImagePlus className="h-3.5 w-3.5 text-ink-muted" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                    MediaAsset Thumbnail
                  </span>
                </div>
                {thumbnailUrl && (
                  <button
                    type="button"
                    onClick={handleClearThumbnail}
                    className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove
                  </button>
                )}
              </div>

              <DropzoneUploader
                key={`${editingItem?.id ?? "new"}-${thumbnailId ?? "none"}`}
                initialAsset={initialDropzoneAsset}
                onUploaded={handleUploaded}
              />

              {!thumbnailUrl && youtubeFallbackUrl && (
                <div className="overflow-hidden rounded-xl border border-rule/80 bg-paper">
                  <img
                    src={youtubeFallbackUrl}
                    alt="Video thumbnail preview"
                    onError={() => {
                      if (fallbackQuality === "hqdefault") {
                        setFallbackQuality("mqdefault");
                      }
                    }}
                    className="aspect-video w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 border-t border-rule/70 px-3 py-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                      YouTube Fallback (saved on submit)
                    </span>
                    <button
                      type="button"
                      onClick={handleApplyYouTubeFallback}
                      className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.14em] text-ink underline"
                    >
                      Use Image
                    </button>
                  </div>
                </div>
              )}

              <input
                type="url"
                value={thumbnailUrl}
                onChange={(e) => {
                  setThumbnailUrl(e.target.value);
                  setThumbnailId(null);
                }}
                placeholder="https://... thumbnail URL"
                className={`${PRESS_INPUT} font-mono`}
              />

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  value={thumbnailAlt}
                  onChange={(e) => setThumbnailAlt(e.target.value)}
                  placeholder="Alt text"
                  className={PRESS_INPUT}
                />
                <input
                  value={thumbnailCredit}
                  onChange={(e) => setThumbnailCredit(e.target.value)}
                  placeholder="Photo credit"
                  className={PRESS_INPUT}
                />
                <select
                  value={thumbnailFocalPoint}
                  onChange={(e) => setThumbnailFocalPoint(e.target.value)}
                  aria-label="Focal point"
                  className={`${PRESS_INPUT} font-mono text-[11px]`}
                >
                  <option value="object-top">Top (object-top)</option>
                  <option value="object-center">Center (object-center)</option>
                  <option value="object-bottom">Bottom (object-bottom)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                value={outlet}
                onChange={(e) => setOutlet(e.target.value)}
                placeholder="Outlet / Channel *"
                className={PRESS_INPUT}
              />
              <input
                type="date"
                value={publishedDate}
                onChange={(e) => setPublishedDate(e.target.value)}
                className={`${PRESS_INPUT} font-mono`}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Topic (e.g., Energy Policy)"
                className={PRESS_INPUT}
              />
              {type === "VIDEO" && (
                <input
                  type="number"
                  min={1}
                  value={durationSec}
                  onChange={(e) => setDurationSec(e.target.value)}
                  placeholder="Duration (seconds)"
                  className={`${PRESS_INPUT} font-mono`}
                />
              )}
            </div>

            <textarea
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Summary or pull-quote for the press archive"
              className="w-full rounded-2xl border border-rule bg-paper px-4 py-3 text-xs leading-relaxed text-ink focus:border-ink focus:outline-none"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                value={sourceRef}
                onChange={(e) => setSourceRef(e.target.value)}
                placeholder="Source Reference"
                className={`${PRESS_INPUT} font-mono`}
              />
              <input
                value={verifierNote}
                onChange={(e) => setVerifierNote(e.target.value)}
                placeholder="Verifier Note"
                className={PRESS_INPUT}
              />
            </div>

            <textarea
              rows={2}
              value={citationApa}
              onChange={(e) => setCitationApa(e.target.value)}
              placeholder="APA Citation (optional)"
              className="w-full rounded-2xl border border-rule bg-paper px-4 py-2.5 font-mono text-xs text-ink focus:border-ink focus:outline-none"
            />
            <textarea
              rows={2}
              value={citationChicago}
              onChange={(e) => setCitationChicago(e.target.value)}
              placeholder="Chicago Citation (optional)"
              className="w-full rounded-2xl border border-rule bg-paper px-4 py-2.5 font-mono text-xs text-ink focus:border-ink focus:outline-none"
            />

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-rule/80 bg-paper-subtle/50 px-4 py-3">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-ink"
              />
              <span className="text-xs text-ink">
                Pin as <strong>Featured Press</strong> spotlight item
              </span>
            </label>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-rule/80 pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="h-9 cursor-pointer rounded-full border-rule px-5 font-mono text-[10px] uppercase tracking-[0.16em]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="h-9 cursor-pointer rounded-full bg-ink px-6 font-mono text-[10px] uppercase tracking-[0.16em] text-paper hover:bg-accent disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save Link"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
