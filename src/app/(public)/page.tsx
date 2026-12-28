import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import ChapterStrip, { type ChapterItem } from "@/components/ChapterStrip";
import {
  FieldStrip,
  TestimonialsBand,
  type TestimonialItem,
} from "@/components/RecordSections";
import { cn } from "@/lib/utils";
import ClimateChampionSection from "@/components/ClimateChampionSection";
import BookLibrarySection from "@/components/BooksLibrarySection";
import { LatestPostsBand } from "@/components/LatestPostsBand";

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
    <div className="w-full">
      {/* Full-width Hero (aligned inner track) */}
      <section className="w-full border-b border-rule bg-paper">
        <div className="mx-auto grid max-w-6xl items-end gap-10 px-6 pt-12 pb-16 md:grid-cols-12 md:pt-16 md:pb-24">
          <div className="space-y-6 md:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-muted">
              Oil Veteran · Executive · Author
            </p>
            <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-7xl">
              Dr. Godswill Sunday
              <span className="block italic text-accent">Ihetu</span>
            </h1>
            <p className="max-w-xl font-serif text-2xl leading-snug text-ink">
              Measured in records, not slogans.
            </p>
            <p className="max-w-xl text-base leading-relaxed text-ink-muted">
              Former Managing Director of NNPC and author of{" "}
              <span className="italic text-ink">Quest for Green</span>. Every
              date, mandate, and publication on this site is built to link back
              to a verifiable source.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/story"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "group inline-flex cursor-pointer items-center gap-1.5 rounded-none bg-accent px-5 text-xs font-medium uppercase tracking-[0.16em] text-paper transition-[border-radius,background-color] duration-300 ease-out hover:rounded-[28px] hover:bg-accent-hover",
                )}
              >
                Know the man
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="relative aspect-4/5 overflow-hidden border border-rule bg-paper-subtle">
              <Image
                src="/assets/image5.jpg"
                alt="Portrait of Dr. Godswill Ihetu"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover object-top grayscale contrast-105"
              />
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
        <FieldStrip
          eyebrow="In the press"
          headline="Articles, interviews, and dispatches"
          ctaLabel="Press archive"
          ctaHref="/press"
          articles={[
            {
              id: "art-1",
              publication: "Archive Draft",
              date: "Pending source",
              title: "Add verified article headline and outlet",
              excerpt:
                "Replace with a verified summary once the primary link is confirmed.",
              href: "/press",
              imageSrc: "/assets/image1.jpg",
            },
            {
              id: "art-2",
              publication: "Archive Draft",
              date: "Pending source",
              title: "Add verified energy-sector profile",
              excerpt:
                "Keep publication dates and citations aligned with the press dossier.",
              href: "/press",
              imageSrc: "/assets/image2.jpg",
            },
            {
              id: "art-3",
              publication: "Archive Draft",
              date: "Pending source",
              title: "Add verified commentary or op-ed",
              excerpt:
                "Link directly to the canonical article URL when available.",
              href: "/press",
              imageSrc: "/assets/image3.jpg",
            },
          ]}
          videos={[
            {
              id: "vid-1",
              outlet: "Broadcast Archive",
              date: "Pending source",
              duration: "—",
              title: "Add verified television or panel interview",
              thumbnailSrc: "/assets/image4.jpg",
              href: "/press",
            },
            {
              id: "vid-2",
              outlet: "Forum Recording",
              date: "Pending source",
              duration: "—",
              title: "Add verified keynote or transition briefing",
              thumbnailSrc: "/assets/image5.jpg",
              href: "/press",
            },
          ]}
        />

        <TestimonialsBand items={testimonials} />

        {/* Lately + Ask AI band */}
        <ClimateChampionSection />
      </div>

      {/* Full-width closing manifesto band */}
      <section className="w-full border-t border-rule bg-paper-subtle/40 py-20 text-center">
        <div className="mx-auto max-w-6xl px-6">
          <p className="font-serif text-3xl italic text-ink md:text-5xl">
            Clarity endures.
          </p>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-ink-muted">
            — GSIhetu Archive
          </p>
        </div>
      </section>
    </div>
  );
}
