import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import BooksLibraryClient, {
  BookPublication,
} from "@/components/BooksLibraryClient";
import { cn } from "@/lib/utils";

const flagshipChapters = [
  "01 · Hydrocarbons, history, and Nigeria's energy reality",
  "02 · Global climate policy & energy transition frameworks",
  "03 · Renewable generation and grid pragmatism",
  "04 · Financing sustainable development without scarcity",
];

const publications: BookPublication[] = [
  {
    id: "quest-for-green",
    title: "Quest for Green",
    subtitle: "Energy transition, climate stewardship, and policy realism.",
    category: "Flagship Book",
    year: "2026",
    format: "Print & Digital",
    pages: "Manuscript",
    coverSrc: "/assets/image1.jpg",
    summary:
      "Dr. Godswill Ihetu's flagship work examining global climate policy, renewable energy generation metrics, and practical transition pathways for developing economies.",
    citation:
      "Ihetu, G. S. (2026). Quest for Green. [Publisher & ISBN pending verification — replace with final publication imprint].",
    sourceUrl: "/contact",
    topics: ["Climate Change", "Energy Transition", "Policy"],
  },
  {
    id: "institutional-stewardship",
    title: "Notes on Institutional Stewardship",
    subtitle: "Selected memoranda and governance reflections.",
    category: "Monographs",
    year: "Archive",
    format: "Dossier Draft",
    pages: "Pending",
    coverSrc: "/assets/image2.jpg",
    summary:
      "Placeholder archive slot for verified speeches, institutional essays, and operational commentary from senior leadership roles.",
    citation:
      "Ihetu, G. S. [Year]. Notes on Institutional Stewardship. GSIhetu Archive Dossier. [Insert canonical URL / file reference].",
    sourceUrl: "/press",
    topics: ["Governance", "NNPC Era", "Operations"],
  },
  {
    id: "systems-in-transition",
    title: "Systems in Transition",
    subtitle: "Briefings on energy security, gas, and renewables.",
    category: "Briefings",
    year: "Index",
    format: "Briefing Series",
    pages: "Pending",
    coverSrc: "/assets/image3.jpg",
    summary:
      "Placeholder archive slot for technical briefings and roundtable papers covering electricity access, transition fuels, and climate frameworks.",
    citation:
      "Ihetu, G. S. [Year]. Systems in Transition: Selected Energy Briefings. GSIhetu Archive Dossier. [Insert canonical URL].",
    sourceUrl: "/contact",
    topics: ["Energy Security", "Renewables", "Infrastructure"],
  },
  {
    id: "public-lectures",
    title: "Public Lectures & Roundtables",
    subtitle: "Keynote transcripts and summit remarks.",
    category: "Briefings",
    year: "Index",
    format: "Transcript Index",
    pages: "Pending",
    coverSrc: "/assets/image4.jpg",
    summary:
      "Placeholder archive slot for dated lecture transcripts, conference slides, and Q&A records linked directly to primary video sources.",
    citation:
      "Ihetu, G. S. [Date]. [Lecture Title]. Delivered at [Venue / Forum]. GSIhetu Archive.",
    sourceUrl: "/press",
    topics: ["Keynotes", "Climate Policy", "Dialogue"],
  },
];

export default function BooksPage() {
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
              Publications &amp; Citations
            </Badge>
          </div>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="space-y-4 lg:col-span-8">
              <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-white sm:text-6xl md:text-7xl">
                The book{" "}
                <span className="italic text-emerald-300">library</span>
              </h1>
              <p className="max-w-2xl font-serif text-xl leading-relaxed text-white/80 sm:text-2xl">
                Featured editions, archive monographs, and sourced briefing
                notes—anchored by{" "}
                <span className="italic text-white">Quest for Green</span>.
              </p>
            </div>

            <div className="border-t border-white/15 pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/55">
                Verification Note
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Secondary monograph titles and citation placeholders are staged
                for layout review. Replace ISBNs, dates, and URLs once each
                primary edition is verified.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Spotlight: Quest for Green */}
      <section
        id="quest-for-green"
        className="w-full scroll-mt-20 border-b border-rule bg-paper-subtle/40 py-16 md:py-20"
      >
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12 lg:items-center">
          {/* 3D Spotlight Cover */}
          <div className="flex justify-center lg:col-span-5 perspective-[1400px]">
            <div className="relative aspect-3/4 w-full max-w-72.5 transition-transform duration-500 ease-out transform-3d transform-[rotateY(-12deg)_rotateX(2deg)] hover:-translate-y-2 hover:transform-[rotateY(-3deg)_rotateX(0deg)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 -right-3.5 bottom-1.5 w-3.5 border-y border-r border-rule bg-[#ece8de] shadow-inner"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-20 w-4 bg-linear-to-r from-black/50 via-white/15 to-transparent"
              />
              <div className="relative h-full w-full overflow-hidden border border-rule bg-ink shadow-[18px_24px_40px_rgba(26,26,24,0.22)]">
                <Image
                  src="/assets/image1.jpg"
                  alt="Quest for Green book cover"
                  fill
                  priority
                  sizes="300px"
                  className="object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/20" />
                <div className="relative z-10 flex h-full flex-col justify-between p-7 text-white">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-300">
                    Flagship Edition · 2026
                  </span>
                  <div className="space-y-2">
                    <h2 className="font-serif text-4xl leading-none">
                      Quest for Green
                    </h2>
                    <p className="text-xs leading-relaxed text-white/75">
                      Dr. Godswill Sunday Ihetu
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Synopsis & Chapter Index */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <Badge
                variant="outline"
                className="rounded-none border-accent/30 bg-accent/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-accent"
              >
                Featured Release
              </Badge>
              <h2 className="font-serif text-4xl leading-tight text-ink sm:text-5xl">
                Quest for Green
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
                Bridging decades inside Nigeria&apos;s energy sector with global
                climate realities,{" "}
                <span className="italic text-ink">Quest for Green</span> lays
                out a pragmatic, data-grounded perspective on how energy systems
                transition responsibly.
              </p>
            </div>

            <div className="divide-y divide-rule border-t border-b border-rule">
              {flagshipChapters.map((ch) => (
                <p key={ch} className="py-3 font-mono text-xs text-ink-muted">
                  {ch}
                </p>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-none bg-accent px-6 text-xs font-medium uppercase tracking-[0.16em] text-paper hover:bg-accent-hover",
                )}
              >
                <BookOpen className="mr-2 h-3.5 w-3.5" />
                Inquire about launch &amp; copies
              </Link>
              <Link
                href="/press"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-none border-ink bg-paper px-6 text-xs font-medium uppercase tracking-[0.16em] text-ink hover:border-accent hover:bg-accent hover:text-paper",
                )}
              >
                <FileText className="mr-2 h-3.5 w-3.5" />
                Related press
                <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Filterable Archive Shelf */}
      <main className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <BooksLibraryClient publications={publications} />
      </main>
    </div>
  );
}
