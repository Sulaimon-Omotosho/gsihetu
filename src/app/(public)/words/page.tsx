// import Link from "next/link";
// import { ArrowLeft, ArrowUpRight } from "lucide-react";
// import { Badge } from "@/components/ui/badge";
// import { buttonVariants } from "@/components/ui/button";
// import WordsArchiveClient, {
//   type WordPost,
// } from "@/components/WordsArchiveClient";
// import { cn } from "@/lib/utils";

// const posts: WordPost[] = [
//   {
//     id: "word-1",
//     slug: "quest-for-green-realism",
//     topic: "Why climate realism starts with grid arithmetic",
//     date: "Pending date",
//     author: "Dr. Godswill Sunday Ihetu",
//     summary:
//       "Draft dispatch — replace with a verified essay excerpt on balancing decarbonization targets, baseload reliability, and financing in emerging economies.",
//     category: "Climate & Transition",
//     readTime: "6 min read",
//     imageSrc: "/assets/image1.jpg",
//     imageAlt: "Editorial frame for Quest for Green dispatch",
//   },
//   {
//     id: "word-2",
//     slug: "institutional-memory-in-energy",
//     topic: "Institutional memory outlasts every headline cycle",
//     date: "Pending date",
//     author: "Dr. Godswill Sunday Ihetu",
//     summary:
//       "Draft dispatch — notes on documented processes, maintenance discipline, and why verifiable records matter more than retrospective commentary.",
//     category: "Energy Leadership",
//     readTime: "5 min read",
//     imageSrc: "/assets/image2.jpg",
//     imageAlt: "Editorial frame for energy leadership essay",
//   },
//   {
//     id: "word-3",
//     slug: "transition-fuels-and-stewardship",
//     topic: "Sequencing transition fuels without losing the decade",
//     date: "Pending date",
//     author: "Dr. Godswill Sunday Ihetu",
//     summary:
//       "Draft dispatch — exploring practical gas-to-renewables bridges, industrial demand, and policy sequencing ahead of full manuscript citations.",
//     category: "Climate & Transition",
//     readTime: "7 min read",
//     imageSrc: "/assets/image4.jpg",
//     imageAlt: "Editorial frame for transition fuels posting",
//   },
//   {
//     id: "word-4",
//     slug: "notes-for-young-engineers",
//     topic: "What field rotations teach before any title arrives",
//     date: "Pending date",
//     author: "Dr. Godswill Sunday Ihetu",
//     summary:
//       "Draft dispatch — reflections for students and early-career analysts on calibrating assumptions, reading primary filings, and owning outcomes.",
//     category: "Dispatches",
//     readTime: "4 min read",
//     imageSrc: "/assets/image5.jpg",
//     imageAlt: "Editorial frame for public dispatch",
//   },
// ];

// export default function WordsPage() {
//   return (
//     <div className="w-full overflow-x-clip bg-paper text-ink">
//       {/* Black Editorial Header */}
//       <section className="w-full border-b border-white/15 bg-black text-white">
//         <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
//           <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
//             <Link
//               href="/"
//               className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-white"
//             >
//               <ArrowLeft className="h-3.5 w-3.5" />
//               <span>Back to archive home</span>
//             </Link>

//             <Badge
//               variant="outline"
//               className="rounded-none border-white/20 bg-white/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/75"
//             >
//               Essays &amp; Dispatches · Draft
//             </Badge>
//           </div>

//           <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
//             <div className="space-y-4 lg:col-span-8">
//               <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-white sm:text-6xl md:text-7xl">
//                 Words &amp;{" "}
//                 <span className="italic text-emerald-300">notes</span>
//               </h1>
//               <p className="max-w-2xl font-serif text-xl leading-relaxed text-white/80 sm:text-2xl">
//                 Long-form postings, climate briefings, and reflections by Dr.
//                 Godswill Sunday Ihetu—staged for final citation alignment.
//               </p>
//             </div>

//             <div className="border-t border-white/15 pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
//               <p className="text-[11px] uppercase tracking-[0.18em] text-white/55">
//                 Publishing Note
//               </p>
//               <p className="mt-2 text-sm leading-relaxed text-white/75">
//                 Each posting links to{" "}
//                 <code className="font-mono text-xs text-emerald-300">
//                   /words/[slug]
//                 </code>
//                 . Swap draft summaries and dates as verified manuscripts are
//                 published.
//               </p>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Main Split-Row Blog Index */}
//       <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
//         <WordsArchiveClient posts={posts} />
//       </div>

//       {/* Bottom Dossier Routing */}
//       <section className="w-full border-t border-rule bg-paper-subtle/40 py-14">
//         <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6">
//           <div className="space-y-1">
//             <p className="text-xs uppercase tracking-[0.2em] text-accent">
//               Archive Cross-References
//             </p>
//             <h2 className="font-serif text-2xl text-ink sm:text-3xl">
//               Explore the books or submit a question
//             </h2>
//           </div>

//           <div className="flex flex-wrap gap-3">
//             <Link
//               href="/books"
//               className={cn(
//                 buttonVariants({ variant: "outline", size: "lg" }),
//                 "rounded-none border-ink bg-paper px-5 text-xs font-medium uppercase tracking-[0.16em] text-ink hover:border-accent hover:bg-accent hover:text-paper",
//               )}
//             >
//               Book library
//             </Link>
//             <Link
//               href="/contact"
//               className={cn(
//                 buttonVariants({ size: "lg" }),
//                 "rounded-none bg-accent px-5 text-xs font-medium uppercase tracking-[0.16em] text-paper hover:bg-accent-hover",
//               )}
//             >
//               Contact desk
//               <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
//             </Link>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }

import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import WordsArchiveClient from "@/components/WordsArchiveClient";
import { WORD_POSTS, type WordPost } from "@/lib/words-data";
import { cn } from "@/lib/utils";

const posts: WordPost[] = WORD_POSTS;

export default function WordsPage() {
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
              Essays &amp; Dispatches · Draft
            </Badge>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="space-y-4 lg:col-span-8">
              <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-white sm:text-6xl md:text-7xl">
                Words &amp;{" "}
                <span className="italic text-emerald-300">notes</span>
              </h1>
              <p className="max-w-2xl font-serif text-xl leading-relaxed text-white/80 sm:text-2xl">
                Long-form postings, climate briefings, and reflections by Dr.
                Godswill Sunday Ihetu—staged for final citation alignment.
              </p>
            </div>

            <div className="border-t border-white/15 pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/55">
                Publishing Note
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Each posting links to{" "}
                <code className="font-mono text-xs text-emerald-300">
                  /words/[slug]
                </code>
                . Swap draft summaries and dates as verified manuscripts are
                published.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split-Row Blog Index */}
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <WordsArchiveClient posts={posts} />
      </div>

      {/* Bottom Dossier Routing */}
      <section className="w-full border-t border-rule bg-paper-subtle/40 py-14">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-accent">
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
                "rounded-none border-ink bg-paper px-5 text-xs font-medium uppercase tracking-[0.16em] text-ink hover:border-accent hover:bg-accent hover:text-paper",
              )}
            >
              Book library
            </Link>
            <Link
              href="/contact"
              className={cn(
                buttonVariants({ size: "lg" }),
                "rounded-none bg-accent px-5 text-xs font-medium uppercase tracking-[0.16em] text-paper hover:bg-accent-hover",
              )}
            >
              Contact desk
              <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
