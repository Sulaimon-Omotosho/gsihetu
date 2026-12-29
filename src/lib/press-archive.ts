import type { PressEntry } from "@/hooks/use-press";
import type { PressArticle, PressVideo } from "@/components/PressArchiveClient";
import { getYouTubeId } from "@/lib/press-helpers";

const FALLBACK_IMAGES = [
  "/assets/image1.jpg",
  "/assets/image2.jpg",
  "/assets/image3.jpg",
  "/assets/image4.jpg",
  "/assets/image5.jpg",
];

const VIDEO_TYPE_VALUES = new Set([
  "VIDEO",
  "INTERVIEW_VIDEO",
  "BROADCAST",
  "WEBINAR",
]);

export function formatPressDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "Archive date";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "Archive date";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return "—:—";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function isPressVideoEntry(item: PressEntry): boolean {
  const normalizedType = String(item.type ?? "")
    .trim()
    .toUpperCase();
  if (VIDEO_TYPE_VALUES.has(normalizedType)) {
    return true;
  }

  if (typeof item.durationSec === "number" && item.durationSec > 0) {
    return true;
  }

  if (getYouTubeId(item.url)) {
    return true;
  }

  const href = (item.url ?? "").toLowerCase();
  return (
    href.includes("vimeo.com/") ||
    href.endsWith(".mp4") ||
    href.endsWith(".webm") ||
    href.endsWith(".m3u8")
  );
}

export function resolveVideoThumbnail(item: PressEntry, index: number): string {
  if (item.thumbnail?.url || item.thumbnailUrl) {
    return (
      item.thumbnail?.url ||
      item.thumbnailUrl ||
      FALLBACK_IMAGES[index % FALLBACK_IMAGES.length]
    );
  }
  const ytId = getYouTubeId(item.url);
  if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
}

export function mapPressToArchive(items: PressEntry[]): {
  articles: PressArticle[];
  videos: PressVideo[];
} {
  const articles: PressArticle[] = [];
  const videos: PressVideo[] = [];

  items.forEach((item, index) => {
    const date = formatPressDate(item.publishedDate);
    const summary =
      item.summary?.trim() ||
      `Published coverage from ${item.outlet} covering ${item.topic || "energy and policy"}.`;

    if (isPressVideoEntry(item)) {
      videos.push({
        id: item.id,
        thumbnailSrc: resolveVideoThumbnail(item, index),
        source: item.outlet,
        date,
        duration: formatDuration(item.durationSec),
        topic: item.title,
        summary,
        href: item.url,
      });
    } else {
      articles.push({
        id: item.id,
        imageSrc:
          item.thumbnail?.url ||
          item.thumbnailUrl ||
          FALLBACK_IMAGES[index % FALLBACK_IMAGES.length],
        source: item.outlet,
        date,
        topic: item.title,
        summary,
        href: item.url,
      });
    }
  });

  return { articles, videos };
}
