// import Image from "next/image";
// import Link from "next/link";
// import {
//   Card,
//   CardContent,
//   CardFooter,
//   CardHeader,
// } from "@/components/ui/card";
// import { Separator } from "@/components/ui/separator";
// import { ArrowRight, Quote } from "lucide-react";
// import { ArrowUpRight, Play } from "lucide-react";
// import { Badge } from "@/components/ui/badge";

// export interface FieldPhoto {
//   src: string;
//   alt: string;
//   caption: string;
// }

// export interface BlogPostPreview {
//   slug: string;
//   title: string;
//   excerpt: string;
//   category: string;
//   date: string;
//   readTime: string;
//   isMostRead?: boolean;
// }

// export interface ArticleItem {
//   id: string;
//   publication: string;
//   date: string;
//   title: string;
//   excerpt: string;
//   href: string;
//   imageSrc?: string;
// }

// export interface VideoItem {
//   id: string;
//   outlet: string;
//   date: string;
//   duration?: string;
//   title: string;
//   thumbnailSrc: string;
//   href: string;
// }

// export interface TestimonialItem {
//   quote: string;
//   author: string;
//   role: string;
//   platform: string;
//   date: string;
//   sourceUrl?: string;
// }

// // const samplePosts: BlogPostPreview[] = [
// //   {
// //     slug: "nigerias-gas-decade-what-remains",
// //     title: "Nigeria’s Gas Decade: What Remains Unfinished",
// //     excerpt:
// //       "Reflections on infrastructure bottlenecks, domestic utilization, and why policy consistency still matters more than announcements.",
// //     category: "Energy",
// //     date: "Dec 12, 2026",
// //     readTime: "6 min read",
// //     isMostRead: true,
// //   },
// //   {
// //     slug: "lessons-from-leading-public-institutions",
// //     title: "Quiet Discipline Inside Large Public Institutions",
// //     excerpt:
// //       "Why institutional memory, documentation, and clear reporting lines often outlast high-profile reform campaigns.",
// //     category: "Governance",
// //     date: "Nov 28, 2026",
// //     readTime: "5 min read",
// //   },
// //   {
// //     slug: "notes-on-writing-quest-for-green",
// //     title: "Notes on Writing Quest for Green",
// //     excerpt:
// //       "How a career rooted in oil and gas engineering led to a practical look at climate transition across West Africa.",
// //     category: "Books",
// //     date: "Nov 10, 2026",
// //     readTime: "4 min read",
// //   },
// // ];

// // export function LatestPostsBand({
// //   posts = samplePosts,
// //   heading = "Latest from the Journal",
// // }: {
// //   posts?: BlogPostPreview[];
// //   heading?: string;
// // }) {
// //   return (
// //     <section className="border-t border-rule py-16">
// //       {/* Header Row */}
// //       <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
// //         <div>
// //           <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
// //             Words &amp; Essays
// //           </p>
// //           <h2 className="mt-2 font-serif text-3xl tracking-tight text-ink md:text-4xl">
// //             {heading}
// //           </h2>
// //         </div>

// //         <Link
// //           href="/words"
// //           className="group inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-accent underline underline-offset-4 transition-colors hover:text-gray-400"
// //         >
// //           View all essays
// //           <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
// //         </Link>
// //       </div>

// //       {/* 3-Column Posts Grid */}
// //       <div className="grid gap-10 md:grid-cols-3">
// //         {posts.slice(0, 3).map((post) => (
// //           <article
// //             key={post.slug}
// //             className="group flex flex-col border-t border-ink pt-4"
// //           >
// //             {/* Meta Row */}
// //             <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.14em] text-ink-muted">
// //               <span>{post.category}</span>
// //               <span aria-hidden="true">·</span>
// //               <span>{post.date}</span>
// //               {post.isMostRead && (
// //                 <span className="ml-auto bg-ink px-2 py-0.5 text-[10px] tracking-[0.16em] text-paper">
// //                   Most Read
// //                 </span>
// //               )}
// //             </div>

// //             {/* Title */}
// //             <h3 className="mt-4 font-serif text-2xl leading-snug tracking-tight text-ink transition-colors group-hover:text-gray-400">
// //               <Link href={`/words/${post.slug}`}>{post.title}</Link>
// //             </h3>

// //             {/* Excerpt */}
// //             <p className="mt-3 text-sm leading-relaxed text-ink-muted">
// //               {post.excerpt}
// //             </p>

// //             {/* Footer Link */}
// //             <div className="mt-auto flex items-center justify-between pt-5 text-xs">
// //               <span className="text-ink-muted">{post.readTime}</span>
// //               <Link
// //                 href={`/words/${post.slug}`}
// //                 className="inline-flex items-center gap-1 uppercase tracking-wider text-accent underline underline-offset-4 transition-colors hover:text-accent-hover"
// //               >
// //                 Read essay
// //                 <ArrowRight className="h-3 w-3 transition-transform duration-300 ease-out group-hover:translate-x-1" />
// //               </Link>
// //             </div>
// //           </article>
// //         ))}
// //       </div>
// //     </section>
// //   );
// // }

// // export function FieldStrip({
// //   eyebrow = "In the press",
// //   headline = "Articles, interviews, and dispatches",
// //   ctaLabel = "Full media archive",
// //   ctaHref = "/press",
// //   articles,
// //   videos,
// // }: {
// //   eyebrow?: string;
// //   headline?: string;
// //   ctaLabel?: string;
// //   ctaHref?: string;
// //   articles: ArticleItem[];
// //   videos: VideoItem[];
// // }) {
// //   return (
// //     <section className="border-t border-rule py-16">
// //       {/* Section Header */}
// //       <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
// //         <div>
// //           <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-muted">
// //             {eyebrow}
// //           </p>
// //           <h2 className="mt-1 font-serif text-3xl text-ink md:text-4xl">
// //             {headline}
// //           </h2>
// //         </div>
// //         <Link
// //           href={ctaHref}
// //           className="inline-flex items-center gap-1 border-b border-ink pb-0.5 text-sm text-ink transition-colors hover:border-black hover:text-gray-400"
// //         >
// //           <span>{ctaLabel}</span>
// //           <ArrowUpRight className="h-3.5 w-3.5" />
// //         </Link>
// //       </div>

// //       <div className="space-y-12">
// //         {/* TIER 1: Articles & Print Features (On Top) */}
// //         <div className="space-y-5">
// //           <div className="grid gap-6 md:grid-cols-3">
// //             {articles.slice(0, 3).map((article, index) => (
// //               <Link
// //                 key={article.id}
// //                 href={article.href}
// //                 target={article.href.startsWith("http") ? "_blank" : undefined}
// //                 rel={
// //                   article.href.startsWith("http")
// //                     ? "noopener noreferrer"
// //                     : undefined
// //                 }
// //                 className="group block h-full"
// //               >
// //                 <Card className="flex h-full flex-col justify-between gap-0 overflow-hidden rounded-2xl border-rule bg-paper p-0 shadow-none transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02] group-hover:border-accent group-hover:shadow-[0_18px_38px_-12px_rgba(26,26,24,0.18)]">
// //                   <div>
// //                     {article.imageSrc && (
// //                       <div className="relative aspect-video w-full overflow-hidden border-b border-rule bg-paper-subtle">
// //                         <Image
// //                           src={article.imageSrc}
// //                           alt={article.title}
// //                           fill
// //                           sizes="(max-width: 768px) 100vw, 33vw"
// //                           className="object-cover object-top grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0"
// //                         />
// //                       </div>
// //                     )}

// //                     <CardHeader className="space-y-2.5 p-5 pb-2">
// //                       <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em] text-ink-muted">
// //                         <span className="font-medium text-accent">
// //                           {article.publication}
// //                         </span>
// //                         <span>{article.date}</span>
// //                       </div>

// //                       <h3 className="font-serif text-xl leading-snug text-ink transition-colors duration-200 group-hover:text-gray-400">
// //                         {article.title}
// //                       </h3>
// //                     </CardHeader>

// //                     <CardContent className="px-5 pt-1 pb-4">
// //                       <p className="line-clamp-3 text-sm leading-relaxed text-ink-muted">
// //                         {article.excerpt}
// //                       </p>
// //                     </CardContent>
// //                   </div>

// //                   <CardFooter className="flex items-center justify-between border-t border-rule/70 px-5 py-3.5 text-xs text-ink-muted transition-colors duration-200 group-hover:text-ink">
// //                     <span>0{index + 1} · Read dispatch</span>
// //                     <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gray-400" />
// //                   </CardFooter>
// //                 </Card>
// //               </Link>
// //             ))}
// //           </div>
// //         </div>

// //         {/* TIER 2: Video Interviews & Briefings (Below) */}
// //         <div className="space-y-5">
// //           <div className="flex items-center justify-between border-b border-rule pb-2.5">
// //             <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-ink">
// //               <Play className="h-3.5 w-3.5 text-accent" />
// //               Recorded Interviews &amp; Briefings
// //             </span>
// //             <span className="text-xs text-ink-muted">Video Links</span>
// //           </div>

// //           <div className="grid gap-6 md:grid-cols-2">
// //             {videos.slice(0, 2).map((video) => (
// //               <Link
// //                 key={video.id}
// //                 href={video.href}
// //                 target={video.href.startsWith("http") ? "_blank" : undefined}
// //                 rel={
// //                   video.href.startsWith("http")
// //                     ? "noopener noreferrer"
// //                     : undefined
// //                 }
// //                 className="group block"
// //               >
// //                 <Card className="overflow-hidden rounded-none border-rule bg-ink p-0 shadow-none transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02] group-hover:border-accent group-hover:shadow-[0_18px_38px_-12px_rgba(26,26,24,0.28)]">
// //                   <div className="relative aspect-video w-full overflow-hidden bg-black">
// //                     <Image
// //                       src={video.thumbnailSrc}
// //                       alt={video.title}
// //                       fill
// //                       sizes="(max-width: 768px) 100vw, 50vw"
// //                       className="object-cover object-top opacity-75 grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-95 group-hover:grayscale-0"
// //                     />
// //                     <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/20" />

// //                     {/* Top badges */}
// //                     <div className="relative z-10 flex items-center justify-between p-4">
// //                       <Badge className="rounded-none border border-white/25 bg-black/60 text-[10px] font-medium uppercase tracking-[0.16em] hover:bg-black/70">
// //                         {video.outlet}
// //                       </Badge>
// //                       {video.duration && (
// //                         <span className="bg-black/70 px-2 py-0.5 font-mono text-[11px] ">
// //                           {video.duration}
// //                         </span>
// //                       )}
// //                     </div>

// //                     {/* Center play affordance */}
// //                     <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
// //                       <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-black/55 backdrop-blur-xs transition-transform duration-300 ease-out group-hover:scale-110 group-hover:border-white">
// //                         <Play className="ml-0.5 h-4 w-4 fill-current" />
// //                       </span>
// //                     </div>
// //                   </div>

// //                   <div className="flex items-end justify-between gap-4 p-5">
// //                     <div className="space-y-1">
// //                       <p className="text-[11px] uppercase tracking-[0.16em]">
// //                         {video.date}
// //                       </p>
// //                       <h3 className="font-serif text-xl leading-snug transition-colors duration-200 group-hover:text-paper-subtle">
// //                         {video.title}
// //                       </h3>
// //                     </div>
// //                     <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gray-400" />
// //                   </div>
// //                 </Card>
// //               </Link>
// //             ))}
// //           </div>
// //         </div>
// //       </div>
// //     </section>
// //   );
// // }

// // export function TestimonialsBand({ items }: { items: TestimonialItem[] }) {
// //   return (
// //     <section className="border-t border-rule py-16">
// //       <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
// //         <div>
// //           <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-muted">
// //             Testimonials
// //           </p>
// //           <h2 className="mt-1 font-serif text-3xl text-ink md:text-4xl">
// //             What people said of him
// //           </h2>
// //         </div>
// //         <Link
// //           href="/press"
// //           className="inline-flex items-center gap-1 border-b border-ink pb-0.5 text-sm text-ink transition-colors hover:border-black hover:text-gray-400"
// //         >
// //           <span>Read all the testimonials</span>
// //           <ArrowUpRight className="h-3.5 w-3.5" />
// //         </Link>
// //       </div>

// //       <div className="grid gap-6 md:grid-cols-3">
// //         {items.map((t, index) => (
// //           <Card
// //             key={`${t.author}-${t.date}-${index}`}
// //             className="group flex flex-col justify-between gap-0 overflow-hidden rounded-2xl border-rule bg-paper-subtle/35 p-0 shadow-none transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.02] hover:border-accent hover:bg-paper hover:shadow-[0_18px_38px_-12px_rgba(26,26,24,0.18)]"
// //           >
// //             <CardContent className="space-y-4 p-6 pb-4">
// //               <div className="flex items-center justify-between gap-2">
// //                 <Quote className="h-4 w-4 text-accent/70 transition-transform duration-300 group-hover:scale-110 group-hover:text-accent" />
// //                 <Badge
// //                   variant="outline"
// //                   className="rounded-none border-rule bg-paper/70 text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted"
// //                 >
// //                   {t.date}
// //                 </Badge>
// //               </div>

// //               <blockquote className="font-serif text-lg leading-relaxed text-ink">
// //                 “{t.quote}”
// //               </blockquote>
// //             </CardContent>

// //             <CardFooter className="flex-col items-start px-6 pt-0 pb-6">
// //               <Separator className="mb-4 bg-rule transition-colors duration-300 group-hover:bg-accent/40" />
// //               <div className="flex w-full items-end justify-between gap-3 text-xs text-ink-muted">
// //                 <div className="space-y-0.5">
// //                   <p className="font-medium text-ink transition-colors group-hover:text-gray-400">
// //                     {t.author}
// //                   </p>
// //                   <p>
// //                     {t.role} · <span className="text-ink/80">{t.platform}</span>
// //                   </p>
// //                 </div>

// //                 {t.sourceUrl && (
// //                   <Link
// //                     href={t.sourceUrl}
// //                     target={
// //                       t.sourceUrl.startsWith("http") ? "_blank" : undefined
// //                     }
// //                     rel={
// //                       t.sourceUrl.startsWith("http")
// //                         ? "noopener noreferrer"
// //                         : undefined
// //                     }
// //                     aria-label={`Verify quote by ${t.author}`}
// //                     className="inline-flex shrink-0 items-center gap-0.5 text-[11px] uppercase tracking-[0.14em] text-accent underline underline-offset-4 hover:text-accent-hover"
// //                   >
// //                     <span>Source</span>
// //                     <ArrowUpRight className="h-3 w-3" />
// //                   </Link>
// //                 )}
// //               </div>
// //             </CardFooter>
// //           </Card>
// //         ))}
// //       </div>
// //     </section>
// //   );
// // }
