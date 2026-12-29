import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";

export interface ChapterItem {
  era: string;
  label: string;
  caption: string;
  href: string;
  imageSrc?: string;
}

const fallbackAssets = [
  "/assets/image1.jpg",
  "/assets/image2.jpg",
  "/assets/image3.jpg",
  "/assets/image4.jpg",
  "/assets/image5.jpg",
];

export default function ChapterStrip({
  heading,
  ctaLabel,
  ctaHref,
  chapters,
}: {
  heading: string;
  ctaLabel: string;
  ctaHref: string;
  chapters: ChapterItem[];
}) {
  const visibleChapters = chapters.slice(0, 5);

  return (
    <section className="border-t border-rule py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            Chronology
          </p>
          <h2 className="font-serif text-3xl text-ink md:text-4xl">
            {heading}
          </h2>
        </div>

        <Link
          href={ctaHref}
          className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-4 py-2 text-xs uppercase tracking-[0.16em] text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-paper-subtle"
        >
          <span>{ctaLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Mobile: horizontal swipe strips; Desktop: expanding accordion strips */}
      <div className="flex gap-3 overflow-x-auto pb-2 md:h-[28rem] md:gap-2 md:overflow-hidden md:rounded-[2rem] md:border md:border-rule/90 md:bg-paper-subtle/50 md:p-2 md:pb-2 md:shadow-[0_22px_52px_-28px_rgba(26,26,24,0.35)]">
        {visibleChapters.map((chapter, index) => {
          const src =
            chapter.imageSrc ?? fallbackAssets[index % fallbackAssets.length];

          return (
            <Link
              key={`${chapter.era}-${chapter.label}-${index}`}
              href={chapter.href}
              className="group relative h-80 min-w-64 shrink-0 overflow-hidden rounded-3xl md:h-full md:min-w-0 md:flex-1 md:shrink md:rounded-[1.5rem] md:transition-[flex-grow] md:duration-500 md:ease-out md:hover:flex-[2.4] md:focus-visible:flex-[2.4]"
            >
              <Card className="relative h-full w-full overflow-hidden rounded-none border border-white/15 bg-black p-0 shadow-none transition-colors duration-300 group-hover:border-emerald-300/45 group-focus-visible:border-emerald-300/45">
                <Image
                  src={src}
                  alt={`${chapter.era} — ${chapter.label}`}
                  fill
                  sizes="(max-width: 768px) 70vw, 40vw"
                  className="object-cover object-top opacity-75 grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-95 group-hover:grayscale-0 group-focus-visible:scale-105 group-focus-visible:opacity-95 group-focus-visible:grayscale-0"
                />

                {/* Vertical gradient scrim so captions stay legible across thin & wide states */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/25" />

                <div className="relative z-10 flex h-full flex-col justify-between p-5 text-white">
                  <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-[0.2em] text-white/80">
                    <span className="rounded-full border border-white/20 bg-black/45 px-3 py-1 font-mono text-[10px] backdrop-blur-xs">
                      {chapter.era}
                    </span>
                    <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-0.5 font-mono text-[10px] text-white/75 backdrop-blur-xs">
                      0{index + 1}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-end justify-between gap-3">
                      <h3 className="font-serif text-2xl leading-tight text-white transition-colors duration-300 group-hover:text-emerald-200 md:text-3xl">
                        {chapter.label}
                      </h3>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white/85 backdrop-blur-xs transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-emerald-300/70 group-hover:bg-emerald-400 group-hover:text-black">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <p className="max-w-sm text-xs leading-relaxed text-white/85 opacity-100 transition-all duration-300 md:line-clamp-2 md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-visible:translate-y-0 md:group-focus-visible:opacity-100">
                      {chapter.caption}
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
