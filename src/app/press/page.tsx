import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import PressArchiveClient, {
  PressArticle,
  PressVideo,
} from "@/components/PressArchiveClient";
import { cn } from "@/lib/utils";

const articles: PressArticle[] = [
  {
    id: "art-1",
    imageSrc: "/assets/image1.jpg",
    source: "Archive Draft · Print",
    date: "Pending date",
    topic: "Energy leadership & institutional stewardship at NNPC",
    summary:
      "Replace with a verified headline and brief summary covering operational governance, policy reform, or public-sector accountability.",
    href: "#",
  },
  {
    id: "art-2",
    imageSrc: "/assets/image2.jpg",
    source: "Archive Draft · Feature",
    date: "Pending date",
    topic: "Quest for Green: Balancing energy security and transition",
    summary:
      "Replace with a verified article excerpt examining Dr. Ihetu's arguments on practical decarbonization and Nigeria's climate realities.",
    href: "#",
  },
  {
    id: "art-3",
    imageSrc: "/assets/image3.jpg",
    source: "Archive Draft · Commentary",
    date: "Pending date",
    topic: "Reflections on infrastructure, data, and long-term planning",
    summary:
      "Replace with a canonical op-ed or profile URL once primary citations and publication dates are confirmed.",
    href: "#",
  },
  {
    id: "art-4",
    imageSrc: "/assets/image4.jpg",
    source: "Archive Draft · Briefing",
    date: "Pending date",
    topic: "Nigeria's role in regional energy transition frameworks",
    summary:
      "Placeholder slot for policy reviews, conference coverage, or newspaper dispatches referencing his technical commentary.",
    href: "#",
  },
  {
    id: "art-5",
    imageSrc: "/assets/image5.jpg",
    source: "Archive Draft · Profile",
    date: "Pending date",
    topic: "From engineering operations to climate advocacy",
    summary:
      "Placeholder slot tracing how decades of sector experience informed his writing and public lectures on sustainability.",
    href: "#",
  },
  {
    id: "art-6",
    imageSrc: "/assets/image1.jpg",
    source: "Archive Draft · Review",
    date: "Pending date",
    topic: "Book launch dispatches and critical responses",
    summary:
      "Placeholder slot for published reviews, guest essays, and media summaries surrounding Quest for Green.",
    href: "#",
  },
];

const videos: PressVideo[] = [
  {
    id: "vid-1",
    thumbnailSrc: "/assets/image4.jpg",
    source: "Broadcast Archive",
    date: "Pending date",
    duration: "—:—",
    topic: "Conversation on energy transition and Quest for Green",
    summary:
      "Replace with a verified television interview or studio discussion link, including broadcast date and exact runtime.",
    href: "#",
  },
  {
    id: "vid-2",
    thumbnailSrc: "/assets/image5.jpg",
    source: "Forum Recording",
    date: "Pending date",
    duration: "—:—",
    topic: "Keynote address on climate realism and African development",
    summary:
      "Replace with a verified conference panel, university lecture, or public forum recording link.",
    href: "#",
  },
  {
    id: "vid-3",
    thumbnailSrc: "/assets/image2.jpg",
    source: "Policy Dialogue",
    date: "Pending date",
    duration: "—:—",
    topic: "Inside NNPC: Lessons in institutional discipline",
    summary:
      "Placeholder video entry for archival interviews detailing executive stewardship and sector reform.",
    href: "#",
  },
  {
    id: "vid-4",
    thumbnailSrc: "/assets/image3.jpg",
    source: "Media Roundtable",
    date: "Pending date",
    duration: "—:—",
    topic: "Q&A on renewables, gas, and the path to net zero",
    summary:
      "Placeholder video entry for short clips, summit Q&A sessions, or press briefings.",
    href: "#",
  },
];

export default function PressPage() {
  return (
    <div className="w-full overflow-x-clip bg-paper text-ink">
      {/* Black Editorial Header */}
      <section className="w-full border-b border-white/15 bg-black text-white">
        <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to archive home</span>
            </Link>

            <Badge
              variant="outline"
              className="rounded-none border-white/20 bg-white/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/75"
            >
              Press &amp; Media Dossier · Draft
            </Badge>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="space-y-4 lg:col-span-8">
              <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-white sm:text-6xl md:text-7xl">
                Articles, interviews{" "}
                <span className="italic text-emerald-300">&amp; press</span>
              </h1>
              <p className="max-w-2xl font-serif text-xl leading-relaxed text-white/80 sm:text-2xl">
                A curated index of published features, commentary, and recorded
                briefings on Dr. Godswill Ihetu and{" "}
                <span className="italic text-white">Quest for Green</span>.
              </p>
            </div>

            <div className="border-t border-white/15 pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/55">
                Archive Note
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Placeholder entries are staged for layout review. Swap in
                verified source names, publication dates, canonical URLs, and
                summaries as each clip is confirmed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Press Grid */}
      <main className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <PressArchiveClient articles={articles} videos={videos} />
      </main>

      {/* Bottom Routing Band */}
      <section className="w-full border-t border-rule bg-paper-subtle/40 py-14">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-accent">
              Continue exploring
            </p>
            <h2 className="font-serif text-2xl text-ink sm:text-3xl">
              Read the story or browse the book library
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/story"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-none border-ink bg-paper px-5 text-xs font-medium uppercase tracking-[0.16em] text-ink hover:border-accent hover:bg-accent hover:text-paper",
              )}
            >
              Story dossier
            </Link>
            <Link
              href="/books"
              className={cn(
                buttonVariants({ size: "lg" }),
                "rounded-none bg-accent px-5 text-xs font-medium uppercase tracking-[0.16em] text-paper hover:bg-accent-hover",
              )}
            >
              <BookOpen className="mr-2 h-3.5 w-3.5" />
              Book library
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
