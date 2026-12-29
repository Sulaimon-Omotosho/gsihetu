import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import RevealOnScroll from "@/components/RevealOnScroll";
import { cn } from "@/lib/utils";

interface StoryEntry {
  year: string;
  title: string;
  body: string;
}

interface StoryChapter {
  id: string;
  number: string;
  era: string;
  topic: string;
  subtitle: string;
  entries: StoryEntry[];
}

const chapters: StoryChapter[] = [
  {
    id: "roots",
    number: "01",
    era: "Foundations",
    topic: "The early years & discipline",
    subtitle:
      "Draft archive — replace with verified academic and early-life dates.",
    entries: [
      {
        year: "1950s–60s",
        title: "A habit of measuring before speaking",
        body: "Before boardrooms and policy summits, his working vocabulary was shaped by quiet preparation, technical curiosity, and the discipline of checking every assumption twice.",
      },
      {
        year: "1970s",
        title: "Engineering foundations",
        body: "Early training grounded him in systems thinking—learning how complex operations depend on maintenance logs, clear accountability, and steady execution under constraint.",
      },
    ],
  },
  {
    id: "industry",
    number: "02",
    era: "Energy Systems",
    topic: "Field work & operational scale",
    subtitle:
      "Draft archive — populate with confirmed engineering assignments.",
    entries: [
      {
        year: "1980s",
        title: "Learning the infrastructure firsthand",
        body: "Field rotations across facilities and supply chains showed how quickly small oversights compound when operations run at national scale.",
      },
      {
        year: "Late 80s",
        title: "Institutional memory over improvisation",
        body: "These years reinforced a preference for documented processes and verifiable records—treating stewardship as consistent coordination rather than headlines.",
      },
    ],
  },
  {
    id: "leadership",
    number: "03",
    era: "NNPC Era",
    topic: "Stewardship at the center",
    subtitle:
      "Draft archive — verify exact tenure dates, mandates, and filings.",
    entries: [
      {
        year: "Tenure",
        title: "Executive oversight under scrutiny",
        body: "Leading at the senior level of NNPC placed every mandate under simultaneous attention from markets, regulators, unions, and the public.",
      },
      {
        year: "Record",
        title: "Separating fact from rumor",
        body: "This dossier section reserves clean slots for board minutes, public filings, and dated press dispatches so institutional context remains traceable.",
      },
    ],
  },
  {
    id: "quest-for-green",
    number: "04",
    era: "Climate Advocacy",
    topic: "The turn to Quest for Green",
    subtitle:
      "Draft archive — align with final manuscript chapters and launch notes.",
    entries: [
      {
        year: "2020s",
        title: "An insider's view on decarbonization",
        body: "Decades inside oil and gas operations did not turn into nostalgia. Instead, they framed the harder question of how developing economies transition without sacrificing reliability.",
      },
      {
        year: "2026",
        title: "Quest for Green",
        body: "Bringing together climate policy, renewable generation metrics, and practical transition pathways—built around verifiable numbers rather than slogans.",
      },
    ],
  },
  {
    id: "dispatches",
    number: "05",
    era: "Public Record",
    topic: "Lectures & the next generation",
    subtitle:
      "Draft archive — attach transcripts, slide decks, and video links.",
    entries: [
      {
        year: "Ongoing",
        title: "Preserving primary records",
        body: "Recent notes focus on archival clarity—ensuring students, journalists, and policymakers can verify dates, arguments, and citations directly from the source.",
      },
    ],
  },
];

const quickJump = chapters.map((c) => ({
  href: `#${c.id}`,
  label: `${c.number} · ${c.era}`,
}));

export default function StoryPage() {
  const footerIsDark = chapters.length % 2 === 1;

  return (
    <div className="w-full overflow-x-clip bg-paper text-ink">
      {/* 0. Top Dossier Header — BLACK with right-anchored image */}
      <section className="relative w-full overflow-hidden border-b border-white/15 bg-[#090d0b] text-white">
        <div className="pointer-events-none absolute -top-28 left-1/4 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

        {/* Right-anchored image spanning top-to-bottom from the right edge */}
        <div className="pointer-events-none absolute inset-y-4 right-4 hidden w-full sm:block sm:w-[52%] lg:w-[42%]">
          <div className="relative h-full w-full overflow-hidden rounded-[2.25rem] border border-white/12">
            <Image
              src="/assets/image5.jpg"
              alt="Dr. Godswill Ihetu"
              fill
              priority
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 52vw, 42vw"
              className="object-cover object-top opacity-85 grayscale"
            />
            <div className="absolute inset-0 bg-linear-to-r from-[#090d0b] via-[#090d0b]/50 to-transparent" />
            <div className="absolute inset-0 bg-linear-to-b from-[#090d0b]/40 via-transparent to-[#090d0b]/60" />
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-6 py-14 md:py-20">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-white/80 backdrop-blur-xs transition-all duration-300 hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to archive home</span>
            </Link>

            <Badge
              variant="outline"
              className="rounded-full border-emerald-300/30 bg-emerald-400/10 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-200 backdrop-blur-xs"
            >
              Biography Dossier · Draft
            </Badge>
          </div>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="space-y-5 rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm sm:p-8 lg:col-span-8">
              <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-white sm:text-6xl md:text-7xl">
                The story,{" "}
                <span className="italic text-emerald-300">
                  chapter by chapter
                </span>
              </h1>
              <p className="max-w-xl font-serif text-xl leading-relaxed text-white/85 sm:text-2xl">
                A chronological record of Dr. Godswill Sunday Ihetu—scroll
                through the entries on the left while each chapter stays pinned
                on the right.
              </p>
            </div>
          </div>

          {/* Quick Jump Rail */}
          <nav
            aria-label="Story chapters"
            className="mt-8 flex flex-wrap gap-2 border-t border-white/15 pt-6"
          >
            {quickJump.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white/85 backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300/60 hover:bg-emerald-400 hover:text-[#091812]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* Alternating Chapters: Paper (even idx) / Black (odd idx) */}
      {chapters.map((chapter, idx) => {
        const isDark = idx % 2 === 1;

        return (
          <section
            key={chapter.id}
            id={chapter.id}
            className={cn(
              "w-full scroll-mt-24 border-b py-20 md:py-28",
              isDark
                ? "border-white/15 bg-[#090d0b] text-white"
                : "border-rule bg-paper text-ink",
            )}
          >
            <div className="mx-auto max-w-6xl px-6">
              <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
                {/* LEFT: Scrolling story entries separated by years */}
                <div className="space-y-6 lg:col-span-7">
                  {chapter.entries.map((entry, entryIdx) => (
                    <RevealOnScroll key={`${chapter.id}-${entryIdx}`}>
                      <article
                        className={cn(
                          "group rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-0.5 sm:p-8",
                          isDark
                            ? "border-white/12 bg-white/[0.03] hover:border-emerald-300/40 hover:bg-white/[0.06]"
                            : "border-rule/90 bg-paper-subtle/45 hover:border-accent/50 hover:bg-paper hover:shadow-[0_18px_40px_-20px_rgba(26,26,24,0.2)]",
                        )}
                      >
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.22em]",
                            isDark
                              ? "border-emerald-300/25 bg-emerald-400/10 text-emerald-300"
                              : "border-accent/25 bg-accent/10 text-accent",
                          )}
                        >
                          {entry.year}
                        </span>
                        <h3
                          className={cn(
                            "mt-4 font-serif text-2xl leading-snug sm:text-3xl",
                            isDark ? "text-white" : "text-ink",
                          )}
                        >
                          {entry.title}
                        </h3>
                        <p
                          className={cn(
                            "mt-3 max-w-xl text-base leading-relaxed",
                            isDark ? "text-white/75" : "text-ink-muted",
                          )}
                        >
                          {entry.body}
                        </p>
                      </article>
                    </RevealOnScroll>
                  ))}
                </div>

                {/* RIGHT: Sticky chapter topic */}
                <aside
                  className={cn(
                    "order-first lg:order-last lg:sticky lg:top-28 lg:col-span-5 lg:self-start",
                  )}
                >
                  <div
                    className={cn(
                      "space-y-4 rounded-[2rem] border p-6 sm:p-8",
                      isDark
                        ? "border-white/15 bg-white/[0.04] backdrop-blur-sm"
                        : "border-rule/90 bg-paper-subtle/60 shadow-2xs",
                    )}
                  >
                    <div
                      className={cn(
                        "inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em]",
                        isDark
                          ? "border-white/15 bg-black/30 text-white/75"
                          : "border-rule/80 bg-paper text-ink-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "font-semibold",
                          isDark ? "text-emerald-300" : "text-accent",
                        )}
                      >
                        {chapter.number}
                      </span>
                      <span>/</span>
                      <span>{chapter.era}</span>
                    </div>

                    <h2
                      className={cn(
                        "font-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl",
                        isDark ? "text-white" : "text-ink",
                      )}
                    >
                      {chapter.topic}
                    </h2>

                    <p
                      className={cn(
                        "text-sm leading-relaxed",
                        isDark ? "text-white/70" : "text-ink-muted",
                      )}
                    >
                      {chapter.subtitle}
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </section>
        );
      })}

      {/* Bottom Dossier Routing — alternates cleanly from last chapter */}
      <section
        className={cn(
          "w-full border-t py-16",
          footerIsDark
            ? "border-white/15 bg-[#090d0b] text-white"
            : "border-rule bg-paper-subtle/40 text-ink",
        )}
      >
        <div className="mx-auto max-w-6xl px-6">
          <div
            className={cn(
              "flex flex-col items-start justify-between gap-8 rounded-[2rem] border p-6 sm:p-8 md:flex-row md:items-center",
              footerIsDark
                ? "border-white/15 bg-white/[0.04]"
                : "border-rule/90 bg-paper shadow-2xs",
            )}
          >
            <div className="space-y-2">
              <p
                className={cn(
                  "font-mono text-[11px] uppercase tracking-[0.2em]",
                  footerIsDark ? "text-emerald-300" : "text-accent",
                )}
              >
                Continue through the record
              </p>
              <h2
                className={cn(
                  "font-serif text-3xl",
                  footerIsDark ? "text-white" : "text-ink",
                )}
              >
                Publications, press clips, and inquiries
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/books"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full bg-accent px-6 text-xs font-medium uppercase tracking-[0.16em] text-paper transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-hover",
                )}
              >
                <BookOpen className="mr-2 h-3.5 w-3.5" />
                Book library
              </Link>
              <Link
                href="/press"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  footerIsDark
                    ? "rounded-full border-white/25 bg-white/5 px-6 text-xs font-medium uppercase tracking-[0.16em] text-white hover:border-emerald-300/60 hover:bg-emerald-400 hover:text-[#091812]"
                    : "rounded-full border-ink bg-paper px-6 text-xs font-medium uppercase tracking-[0.16em] text-ink hover:border-accent hover:bg-accent hover:text-paper",
                )}
              >
                <FileText className="mr-2 h-3.5 w-3.5" />
                Press dossier
              </Link>
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  footerIsDark
                    ? "rounded-full px-5 text-xs font-medium uppercase tracking-[0.16em] text-white/80 hover:bg-white/10 hover:text-white"
                    : "rounded-full px-5 text-xs font-medium uppercase tracking-[0.16em] text-ink hover:bg-paper-subtle hover:text-accent",
                )}
              >
                Contact
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
