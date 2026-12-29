"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import RevealOnScroll from "@/components/RevealOnScroll";
import { wordsKeys } from "@/lib/queries/words-keys";

function looksLikeHtml(value: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

function sanitizeBasicHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export default function WordArticleBody({
  slug,
  bodyMarkdown,
  pullQuote,
  authorName,
}: {
  slug: string;
  bodyMarkdown: string;
  pullQuote: string | null;
  authorName: string;
}) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/words/${encodeURIComponent(slug)}/view`, {
      method: "POST",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(() => {
        queryClient.invalidateQueries({ queryKey: wordsKeys.lists() });
      })
      .catch(() => {
        // ignore aborted or optional view endpoint errors
      });
    return () => controller.abort();
  }, [queryClient, slug]);

  const trimmed = bodyMarkdown.trim();
  const isHtml = looksLikeHtml(trimmed);
  const paragraphs = isHtml
    ? []
    : trimmed
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

  return (
    <div className="space-y-10">
      {isHtml ? (
        <RevealOnScroll>
          <div
            className="prose prose-lg max-w-none font-serif text-ink/90 prose-headings:font-serif prose-headings:tracking-tight prose-headings:text-ink prose-a:text-accent prose-blockquote:border-accent prose-blockquote:bg-paper-subtle/60 prose-blockquote:py-1 prose-blockquote:italic"
            dangerouslySetInnerHTML={{ __html: sanitizeBasicHtml(trimmed) }}
          />
        </RevealOnScroll>
      ) : (
        <div className="space-y-6 font-serif text-lg leading-relaxed text-ink/90">
          {paragraphs.slice(0, 2).map((paragraph, idx) => (
            <RevealOnScroll key={`lead-${idx}`}>
              <p>{paragraph}</p>
            </RevealOnScroll>
          ))}

          {pullQuote && (
            <RevealOnScroll>
              <blockquote className="my-12 rounded-3xl border border-rule bg-paper-subtle/70 px-7 py-9 shadow-2xs sm:px-10">
                <p className="font-serif text-2xl italic leading-snug text-ink sm:text-3xl">
                  &ldquo;{pullQuote}&rdquo;
                </p>
                <footer className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                  — {authorName}
                </footer>
              </blockquote>
            </RevealOnScroll>
          )}

          {paragraphs.slice(2).map((paragraph, idx) => (
            <RevealOnScroll key={`tail-${idx}`}>
              <p>{paragraph}</p>
            </RevealOnScroll>
          ))}
        </div>
      )}

      {isHtml && pullQuote && (
        <RevealOnScroll>
          <blockquote className="rounded-3xl border border-rule bg-paper-subtle/70 px-7 py-9 shadow-2xs sm:px-10">
            <p className="font-serif text-2xl italic leading-snug text-ink sm:text-3xl">
              &ldquo;{pullQuote}&rdquo;
            </p>
            <footer className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-accent">
              — {authorName}
            </footer>
          </blockquote>
        </RevealOnScroll>
      )}
    </div>
  );
}
