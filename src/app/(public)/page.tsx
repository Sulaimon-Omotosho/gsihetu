import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import ChapterStrip, { type ChapterItem } from "@/components/ChapterStrip";
import ClimateChampionSection from "@/components/ClimateChampionSection";
import BookLibrarySection from "@/components/public/BookLibrarySection";
import { LatestPostsBand } from "@/components/LatestPostsBand";
import { FieldStrip } from "@/components/public/field-strip/FieldStrip";
import {
  TestimonialsBand,
  type TestimonialItem,
} from "@/components/public/testimonials";
import { cn } from "@/lib/utils";

const chapters: ChapterItem[] = [
  {
    era: "Roots",
    label: "Foundations",
    caption: "Early training, technical discipline, and public-service values.",
    href: "/story#roots",
  },
  {
    era: "Industry",
    label: "Energy Systems",
    caption:
      "Operations, infrastructure delivery, and institutional stewardship.",
    href: "/story#industry",
  },
  {
    era: "Leadership",
    label: "NNPC Era",
    caption:
      "Executive oversight, reforms, and verifiable institutional records.",
    href: "/story#leadership",
  },
  {
    era: "Now",
    label: "Quest for Green",
    caption: "Climate policy, energy transition writing, and public briefings.",
    href: "/books",
  },
];

const testimonials: TestimonialItem[] = [
  {
    quote: "Add verified, dated colleague or institutional quotes here.",
    author: "Colleague Name",
    role: "Former Board / Sector Lead",
    platform: "Archive",
    date: "Pending verification",
  },
  {
    quote: "Every quote on a dossier site should carry date and attribution.",
    author: "Moderator / Editor",
    role: "Energy Forum",
    platform: "Transcript",
    date: "Pending verification",
  },
  {
    quote: "Replace placeholders only after confirming exact wording.",
    author: "Policy Fellow",
    role: "Research Desk",
    platform: "Publication",
    date: "Pending verification",
  },
];

export default function HomePage() {
  return (
    <div className="w-full overflow-x-clip bg-paper text-ink">
      {/* Full-width Hero */}
      <section className="relative w-full border-b border-rule bg-linear-to-b from-paper via-paper to-paper-subtle/45">
        <div className="pointer-events-none absolute -top-28 right-12 h-80 w-80 rounded-full bg-accent/8 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 pt-10 pb-16 md:grid-cols-12 md:pt-14 md:pb-24">
          <div className="space-y-6 md:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-rule/90 bg-paper-subtle/75 px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-ink-muted shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>Oil Veteran · Executive · Author</span>
            </div>

            <h1 className="font-serif text-5xl leading-[0.96] tracking-tight text-ink sm:text-6xl lg:text-7xl">
              Dr. Godswill Sunday
              <span className="block italic text-accent">Ihetu</span>
            </h1>

            <p className="max-w-xl font-serif text-2xl leading-snug text-ink/95 sm:text-[26px]">
              Measured in records, not slogans.
            </p>

            <p className="max-w-xl text-base leading-relaxed text-ink-muted">
              Former Managing Director of NNPC and author of{" "}
              <span className="italic text-ink">Quest for Green</span>. Every
              date, mandate, and publication on this site is built to link back
              to a verifiable source.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/story"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "group inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-6 text-xs font-medium uppercase tracking-[0.16em] text-paper shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md",
                )}
              >
                <span>Know the man</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </Link>

              <Link
                href="/books"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "inline-flex items-center gap-2 rounded-full border-rule bg-paper/90 px-6 text-xs font-medium uppercase tracking-[0.16em] text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-paper-subtle",
                )}
              >
                <BookOpen className="h-3.5 w-3.5 text-accent" />
                <span>Quest for Green</span>
              </Link>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="group relative rounded-[2rem] border border-rule/90 bg-paper-subtle/60 p-2.5 shadow-[0_24px_60px_-24px_rgba(26,26,24,0.28)]">
              <div className="relative aspect-4/5 overflow-hidden rounded-[1.5rem] border border-rule/70 bg-paper-subtle">
                <Image
                  src="/assets/image5.jpg"
                  alt="Portrait of Dr. Godswill Ihetu"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover object-top grayscale contrast-105 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/25 to-transparent p-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/90 backdrop-blur-sm">
                    <Sparkles className="h-3 w-3 text-emerald-300" />
                    <span>Primary Dossier Portrait</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content Bands wrapped in consistent max-w-6xl track */}
      <div className="mx-auto max-w-6xl px-6">
        <ChapterStrip
          heading="Chapters of the record"
          ctaLabel="Full biography"
          ctaHref="/story"
          chapters={chapters}
        />

        <LatestPostsBand />
        <BookLibrarySection />
        <FieldStrip />

        <TestimonialsBand
          items={testimonials}
          eyebrow="Testimonials"
          headline="What people said of him"
          ctaLabel="Read all the testimonials"
          ctaHref="/press"
        />

        <ClimateChampionSection />
      </div>

      {/* Full-width closing manifesto band */}
      <section className="w-full border-t border-rule bg-paper-subtle/40 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="rounded-[2rem] border border-rule/80 bg-linear-to-b from-paper to-paper-subtle/70 px-6 py-14 text-center shadow-2xs sm:px-12">
            <p className="font-serif text-3xl italic tracking-tight text-ink md:text-5xl">
              Clarity endures.
            </p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              — GSIhetu Archive
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
