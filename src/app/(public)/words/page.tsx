// import Link from "next/link";
// import { ArrowLeft, ArrowUpRight, Sparkles } from "lucide-react";
// import { Badge } from "@/components/ui/badge";
// import { buttonVariants } from "@/components/ui/button";
// import WordsArchiveClient from "@/components/WordsArchiveClient";
// import { cn } from "@/lib/utils";

// export default function WordsPage() {
//   return (
//     <div className="w-full overflow-x-clip bg-paper text-ink">
//       {/* Sleek Rounded Editorial Masthead */}
//       <section className="w-full border-b border-rule bg-ink text-paper">
//         <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
//           <div className="rounded-3xl border border-white/12 bg-white/4 p-6 shadow-2xl shadow-black/25 backdrop-blur-sm sm:p-10">
//             <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
//               <Link
//                 href="/"
//                 className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/80 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-paper"
//               >
//                 <ArrowLeft className="h-3.5 w-3.5" />
//                 <span>Back to archive home</span>
//               </Link>

//               <Badge
//                 variant="outline"
//                 className="rounded-full border-emerald-300/30 bg-emerald-400/10 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-200"
//               >
//                 <Sparkles className="mr-1.5 h-3 w-3" />
//                 Published Archive · Live DB
//               </Badge>
//             </div>

//             <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
//               <div className="space-y-4 lg:col-span-8">
//                 <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-paper sm:text-6xl md:text-7xl">
//                   Words &amp;{" "}
//                   <span className="italic text-emerald-300">notes</span>
//                 </h1>
//                 <p className="max-w-2xl font-serif text-xl leading-relaxed text-paper/80 sm:text-2xl">
//                   Long-form essays, climate briefings, and reflections by Dr.
//                   Godswill Sunday Ihetu—curated from the live archive.
//                 </p>
//               </div>

//               <div className="rounded-2xl border border-white/12 bg-black/25 p-5 lg:col-span-4">
//                 <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/55">
//                   Reading Index
//                 </p>
//                 <p className="mt-2 text-sm leading-relaxed text-paper/80">
//                   Essays load dynamically via{" "}
//                   <code className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">
//                     /api/words
//                   </code>{" "}
//                   and link directly to{" "}
//                   <code className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">
//                     /words/[slug]
//                   </code>
//                   .
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Main Archive Index (TanStack Query backed) */}
//       <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
//         <WordsArchiveClient />
//       </div>

//       {/* Bottom Rounded Dossier Routing */}
//       <section className="w-full border-t border-rule bg-paper-subtle/50 py-14">
//         <div className="mx-auto max-w-6xl px-6">
//           <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-rule bg-paper p-7 shadow-sm sm:p-9">
//             <div className="space-y-1.5">
//               <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
//                 Archive Cross-References
//               </p>
//               <h2 className="font-serif text-2xl text-ink sm:text-3xl">
//                 Explore the books or submit a question
//               </h2>
//             </div>

//             <div className="flex flex-wrap gap-3">
//               <Link
//                 href="/books"
//                 className={cn(
//                   buttonVariants({ variant: "outline", size: "lg" }),
//                   "rounded-full border-rule bg-paper-subtle px-6 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent hover:bg-accent hover:text-paper",
//                 )}
//               >
//                 Book library
//               </Link>
//               <Link
//                 href="/contact"
//                 className={cn(
//                   buttonVariants({ size: "lg" }),
//                   "rounded-full bg-accent px-6 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-accent-hover",
//                 )}
//               >
//                 Contact desk
//                 <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
//               </Link>
//             </div>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import WordsArchiveClient from "@/components/WordsArchiveClient";
import { cn } from "@/lib/utils";

export default function WordsPage() {
  return (
    <div className="w-full overflow-x-clip bg-paper text-ink">
      {/* Sleek Rounded Editorial Masthead */}
      <section className="relative w-full overflow-hidden border-b border-rule bg-ink text-paper">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-emerald-400/12 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-6 py-12 md:py-16">
          <div className="rounded-[2rem] border border-white/12 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/80 transition-all duration-200 hover:-translate-x-0.5 hover:border-white/35 hover:bg-white/10 hover:text-paper"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to archive home</span>
              </Link>

              <Badge
                variant="outline"
                className="rounded-full border-emerald-300/35 bg-emerald-400/12 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-200"
              >
                <Sparkles className="mr-1.5 h-3 w-3" />
                Published Archive · Live DB
              </Badge>
            </div>

            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="space-y-4 lg:col-span-8">
                <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-paper sm:text-6xl md:text-7xl">
                  Words &amp;{" "}
                  <span className="italic text-emerald-300">notes</span>
                </h1>
                <p className="max-w-2xl font-serif text-xl leading-relaxed text-paper/80 sm:text-2xl">
                  Long-form essays, climate briefings, and reflections by Dr.
                  Godswill Sunday Ihetu—curated from the live archive.
                </p>
              </div>

              <div className="rounded-2xl border border-white/12 bg-black/35 p-5 shadow-inner lg:col-span-4">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300/90">
                    Reading Index
                  </p>
                  <BookOpen className="h-3.5 w-3.5 text-paper/50" />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-paper/80">
                  Essays stream from{" "}
                  <code className="rounded-md border border-white/10 bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">
                    /api/words
                  </code>{" "}
                  with full reader views at{" "}
                  <code className="rounded-md border border-white/10 bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">
                    /words/[slug]
                  </code>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Archive Index (TanStack Query backed) */}
      <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
        <WordsArchiveClient />
      </div>

      {/* Bottom Rounded Dossier Routing */}
      <section className="w-full border-t border-rule bg-paper-subtle/50 py-14">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[2rem] border border-rule bg-gradient-to-r from-paper via-paper to-paper-subtle/60 p-7 shadow-sm sm:p-9">
            <div className="space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                Archive Cross-References
              </p>
              <h2 className="font-serif text-2xl text-ink sm:text-3xl">
                Explore the books or submit a question
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/books"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-full border-rule bg-paper px-6 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-paper",
                )}
              >
                Book library
              </Link>
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full bg-accent px-6 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-paper shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover",
                )}
              >
                Contact desk
                <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
