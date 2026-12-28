import Image from "next/image";
import Link from "next/link";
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
        <h2 className="font-serif text-3xl text-ink md:text-4xl">{heading}</h2>
        <Link
          href={ctaHref}
          className="border-b border-ink pb-0.5 text-sm text-ink transition-colors duration-300 hover:border-black hover:text-gray-400"
        >
          {ctaLabel}
        </Link>
      </div>

      {/* Mobile: horizontal swipe strips; Desktop: expanding accordion strips */}
      <div className="flex gap-2 overflow-x-auto md:h-107.5 md:gap-0 md:overflow-hidden md:border md:border-rule">
        {visibleChapters.map((chapter, index) => {
          const src =
            chapter.imageSrc ?? fallbackAssets[index % fallbackAssets.length];

          return (
            <Link
              key={`${chapter.era}-${chapter.label}-${index}`}
              href={chapter.href}
              className="group relative h-80 min-w-55 shrink-0 overflow-hidden md:h-full md:min-w-0 md:flex-1 md:shrink md:transition-[flex-grow] md:duration-500 md:ease-out md:hover:flex-[2.4] md:focus-visible:flex-[2.4]"
            >
              <Card className="relative h-full w-full overflow-hidden rounded-none border-0 border-r border-white/15 bg-black p-0 shadow-none last:border-r-0">
                <Image
                  src={src}
                  alt={`${chapter.era} — ${chapter.label}`}
                  fill
                  sizes="(max-width: 768px) 60vw, 35vw"
                  className="object-cover object-top opacity-75 grayscale transition-all duration-500 group-hover:scale-105 group-hover:opacity-90 group-focus-visible:scale-105 group-focus-visible:opacity-90"
                />

                {/* Vertical gradient scrim so captions stay legible across thin & wide states */}
                <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/20" />

                <div className="relative z-10 flex h-full flex-col justify-between p-5 text-white">
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-white/75">
                    <span>{chapter.era}</span>
                    <span className="font-mono text-[11px] text-white/60">
                      0{index + 1}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-serif text-2xl leading-tight text-white md:text-3xl">
                      {chapter.label}
                    </h3>
                    <p className="max-w-sm text-xs leading-relaxed text-white/80 opacity-100 transition-opacity duration-300 md:line-clamp-2 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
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
