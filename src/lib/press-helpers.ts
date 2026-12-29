export const PRESS_INPUT =
  "h-10 w-full rounded-2xl border border-rule bg-paper px-4 text-xs text-ink focus:border-ink focus:outline-none";

export function getDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

export function getYouTubeId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1) || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      return parsed.searchParams.get("v");
    }
    return null;
  } catch {
    return null;
  }
}

export function formatPressDate(iso: string | null): string {
  if (!iso) return "Undated";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Undated";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatPressDuration(sec: number | null): string | null {
  if (!sec || sec <= 0) return null;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

export function toDateInput(iso: string | null): string {
  return iso ? iso.slice(0, 10) : "";
}

export interface VideoMeta {
  provider: "youtube" | "vimeo" | "dailymotion";
  id: string;
  thumbnailUrl: string;
  fallbackThumbnailUrl?: string;
}

export function extractVideoMeta(rawUrl: string): VideoMeta | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (!id) return null;
      return {
        provider: "youtube",
        id,
        thumbnailUrl: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
        fallbackThumbnailUrl: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
      };
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const id =
        parsed.searchParams.get("v") ||
        parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1];
      if (!id) return null;
      return {
        provider: "youtube",
        id,
        thumbnailUrl: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
        fallbackThumbnailUrl: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
      };
    }

    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id = parsed.pathname.match(/\/(?:video\/)?(\d+)/)?.[1];
      return id ? { provider: "vimeo", id, thumbnailUrl: "" } : null;
    }

    if (host === "dailymotion.com" || host === "dai.ly") {
      const id =
        host === "dai.ly"
          ? parsed.pathname.split("/").filter(Boolean)[0]
          : parsed.pathname.match(/^\/video\/([^_/?]+)/)?.[1];
      return id
        ? {
            provider: "dailymotion",
            id,
            thumbnailUrl: `https://www.dailymotion.com/thumbnail/video/${id}`,
          }
        : null;
    }

    return null;
  } catch {
    return null;
  }
}
