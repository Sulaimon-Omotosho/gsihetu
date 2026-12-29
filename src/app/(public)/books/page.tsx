import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import BooksLibraryClient from "@/components/BooksLibraryClient";

export default function BooksPage() {
  return (
    <div className="w-full overflow-x-clip bg-paper text-ink">
      {/* Dark Rounded Editorial Header */}
      <section className="relative w-full overflow-hidden border-b border-white/15 bg-[#090d0b] text-white">
        <div className="pointer-events-none absolute -top-28 left-1/4 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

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
              className="inline-flex items-center gap-1.5 rounded-full border-emerald-300/30 bg-emerald-400/10 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-200 backdrop-blur-xs"
            >
              <Sparkles className="h-3 w-3" />
              Publications &amp; Citations
            </Badge>
          </div>

          <div className="grid gap-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm sm:p-8 lg:grid-cols-12 lg:items-end">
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

            <div className="rounded-2xl border border-white/12 bg-black/35 p-5 backdrop-blur-xs lg:col-span-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-300/90">
                Archive Record
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Every volume listed below is served live from the published
                catalog with verified metadata, edition links, and ready-to-copy
                citations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Spotlight + Filterable Archive Shelf */}
      <BooksLibraryClient />
    </div>
  );
}
