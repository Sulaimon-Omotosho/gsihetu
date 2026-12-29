// "use client";

// import Image from "next/image";
// import Link from "next/link";
// import { useMemo, useState } from "react";
// import {
//   ArrowUpRight,
//   BookOpen,
//   Flame,
//   Search,
//   Sparkles,
//   X,
// } from "lucide-react";
// import { Badge } from "@/components/ui/badge";
// import RevealOnScroll from "@/components/RevealOnScroll";
// import { usePublicWordsQuery, type WordRecord } from "@/hooks/use-words";
// import { cn } from "@/lib/utils";

// interface WordsArchiveClientProps {
//   initialPosts?: WordRecord[];
// }

// type SortMode = "recent" | "most-read";

// function formatDate(post: WordRecord): string {
//   const raw = post.publishedAt ?? post.createdAt;
//   const parsed = new Date(raw);
//   if (Number.isNaN(parsed.getTime())) return "";
//   return new Intl.DateTimeFormat("en-GB", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   }).format(parsed);
// }

// function ArchiveSkeleton() {
//   return (
//     <div className="space-y-10">
//       <div className="flex flex-wrap gap-2.5">
//         {[0, 1, 2, 3].map((i) => (
//           <div
//             key={i}
//             className="h-10 w-32 animate-pulse rounded-full border border-rule bg-paper-subtle"
//           />
//         ))}
//       </div>
//       <div className="space-y-6">
//         {[0, 1, 2].map((i) => (
//           <div
//             key={i}
//             className="grid gap-8 rounded-3xl border border-rule bg-paper-subtle/50 p-6 lg:grid-cols-12 lg:items-center lg:p-8"
//           >
//             <div className="space-y-4 lg:col-span-7">
//               <div className="h-4 w-48 animate-pulse rounded-full bg-rule/70" />
//               <div className="h-10 w-4/5 animate-pulse rounded-xl bg-rule/70" />
//               <div className="h-4 w-full animate-pulse rounded bg-rule/50" />
//               <div className="h-4 w-2/3 animate-pulse rounded bg-rule/50" />
//             </div>
//             <div className="aspect-4/3 w-full animate-pulse rounded-2xl bg-rule/60 lg:col-span-5" />
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// export default function WordsArchiveClient({
//   initialPosts,
// }: WordsArchiveClientProps) {
//   const [selectedCategory, setSelectedCategory] = useState<string>("All");
//   const [selectedTag, setSelectedTag] = useState<string | null>(null);
//   const [query, setQuery] = useState("");
//   const [sortBy, setSortBy] = useState<SortMode>("recent");

//   const {
//     data: posts = [],
//     isLoading,
//     isError,
//     error,
//     isFetching,
//     refetch,
//   } = usePublicWordsQuery(
//     {},
//     {
//       staleTime: 60_000,
//       ...(initialPosts ? { initialData: initialPosts } : {}),
//     },
//   );

//   const categories = useMemo(() => {
//     const set = new Set<string>();
//     for (const post of posts) {
//       if (post.category?.trim()) set.add(post.category.trim());
//     }
//     return ["All", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
//   }, [posts]);

//   const topViews = useMemo(
//     () => Math.max(0, ...posts.map((p) => p.viewCount ?? 0)),
//     [posts],
//   );

//   const visiblePosts = useMemo(() => {
//     const q = query.trim().toLowerCase();

//     const filtered = posts.filter((post) => {
//       const matchesCategory =
//         selectedCategory === "All" ||
//         (post.category ?? "").toLowerCase() === selectedCategory.toLowerCase();

//       const matchesTag =
//         !selectedTag ||
//         post.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase());

//       const matchesQuery =
//         !q ||
//         post.title.toLowerCase().includes(q) ||
//         (post.subtitle ?? "").toLowerCase().includes(q) ||
//         post.excerpt.toLowerCase().includes(q) ||
//         post.authorName.toLowerCase().includes(q) ||
//         post.tags.some((t) => t.toLowerCase().includes(q));

//       return matchesCategory && matchesTag && matchesQuery;
//     });

//     if (sortBy === "most-read") {
//       return [...filtered].sort((a, b) => {
//         if (b.viewCount !== a.viewCount) return b.viewCount - a.viewCount;
//         return (
//           new Date(b.publishedAt ?? b.createdAt).getTime() -
//           new Date(a.publishedAt ?? a.createdAt).getTime()
//         );
//       });
//     }

//     return [...filtered].sort(
//       (a, b) =>
//         new Date(b.publishedAt ?? b.createdAt).getTime() -
//         new Date(a.publishedAt ?? a.createdAt).getTime(),
//     );
//   }, [posts, query, selectedCategory, selectedTag, sortBy]);

//   if (isLoading && posts.length === 0) {
//     return <ArchiveSkeleton />;
//   }

//   if (isError) {
//     return (
//       <div className="rounded-3xl border border-rule bg-paper-subtle/60 p-10 text-center">
//         <p className="font-serif text-2xl text-ink">
//           Unable to load published essays
//         </p>
//         <p className="mt-2 text-sm text-ink-muted">
//           {error?.message || "Please try refreshing the archive."}
//         </p>
//         <button
//           type="button"
//           onClick={() => refetch()}
//           className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-colors hover:bg-accent-hover"
//         >
//           Retry
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-12">
//       {/* Category Filter Rail + Search & Sort */}
//       <div className="flex flex-col gap-4 rounded-3xl border border-rule bg-paper-subtle/50 p-4 shadow-2xs sm:p-5 lg:flex-row lg:items-center lg:justify-between">
//         <div className="flex flex-wrap gap-2">
//           {categories.map((category) => {
//             const active = selectedCategory === category;
//             const count =
//               category === "All"
//                 ? posts.length
//                 : posts.filter(
//                     (p) =>
//                       (p.category ?? "").toLowerCase() ===
//                       category.toLowerCase(),
//                   ).length;

//             return (
//               <button
//                 key={category}
//                 type="button"
//                 onClick={() => setSelectedCategory(category)}
//                 className={cn(
//                   "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-all duration-200",
//                   active
//                     ? "border-accent bg-accent text-paper shadow-xs"
//                     : "border-rule bg-paper text-ink hover:border-accent/50 hover:text-accent",
//                 )}
//               >
//                 <span>{category}</span>
//                 <span
//                   className={cn(
//                     "font-mono text-[10px]",
//                     active ? "text-paper/85" : "text-ink-muted",
//                   )}
//                 >
//                   {count}
//                 </span>
//               </button>
//             );
//           })}
//         </div>

//         <div className="flex flex-wrap items-center gap-3">
//           <div className="inline-flex rounded-full border border-rule bg-paper p-1">
//             <button
//               type="button"
//               onClick={() => setSortBy("recent")}
//               className={cn(
//                 "cursor-pointer rounded-full px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
//                 sortBy === "recent"
//                   ? "bg-ink text-paper"
//                   : "text-ink-muted hover:text-ink",
//               )}
//             >
//               Latest
//             </button>
//             <button
//               type="button"
//               onClick={() => setSortBy("most-read")}
//               className={cn(
//                 "inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
//                 sortBy === "most-read"
//                   ? "bg-accent text-paper"
//                   : "text-ink-muted hover:text-ink",
//               )}
//             >
//               <Flame className="h-3 w-3" />
//               Most Read
//             </button>
//           </div>

//           <div className="relative min-w-52 flex-1 sm:flex-initial">
//             <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
//             <input
//               type="search"
//               value={query}
//               onChange={(e) => setQuery(e.target.value)}
//               placeholder="Search essays..."
//               className="h-9 w-full rounded-full border border-rule bg-paper pl-9 pr-4 text-xs text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none"
//             />
//           </div>

//           <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
//             {visiblePosts.length}{" "}
//             {visiblePosts.length === 1 ? "posting" : "postings"}
//           </p>
//         </div>
//       </div>

//       {/* Active Tag Filter / Live Sync Indicator */}
//       {(selectedTag || isFetching) && (
//         <div className="flex flex-wrap items-center justify-between gap-3 px-1">
//           {selectedTag ? (
//             <button
//               type="button"
//               onClick={() => setSelectedTag(null)}
//               className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-accent hover:bg-accent/15"
//             >
//               <span>Tag: #{selectedTag}</span>
//               <X className="h-3 w-3" />
//             </button>
//           ) : (
//             <span />
//           )}
//           {isFetching && (
//             <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
//               <Sparkles className="h-3 w-3 text-accent" />
//               Syncing archive…
//             </span>
//           )}
//         </div>
//       )}

//       {/* Split-Row Editorial Postings */}
//       {visiblePosts.length === 0 ? (
//         <div className="rounded-3xl border border-rule bg-paper-subtle/50 p-12 text-center">
//           <p className="font-serif text-2xl text-ink">No matching postings</p>
//           <p className="mt-1.5 text-sm text-ink-muted">
//             Try another category, tag, or search term.
//           </p>
//         </div>
//       ) : (
//         <div className="space-y-6">
//           {visiblePosts.map((post, index) => {
//             const isMostRead = topViews > 0 && post.viewCount === topViews;
//             const dateLabel = formatDate(post);

//             return (
//               <RevealOnScroll key={post.id}>
//                 <article className="group rounded-3xl border border-rule bg-paper p-6 shadow-2xs transition-all duration-300 hover:border-accent/40 hover:shadow-xl hover:shadow-black/5 md:p-8 lg:p-10">
//                   <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
//                     {/* LEFT: Metadata, Headline, Summary, Footer */}
//                     <div className="space-y-4 lg:col-span-7">
//                       <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs uppercase tracking-[0.16em]">
//                         <Badge
//                           variant="outline"
//                           className="rounded-full border-accent/35 bg-accent/5 px-3 py-0.5 text-[10px] font-medium text-accent"
//                         >
//                           {post.category || "Essay"}
//                         </Badge>
//                         {dateLabel && (
//                           <span className="font-mono text-ink-muted">
//                             {dateLabel}
//                           </span>
//                         )}
//                         <span className="text-rule">/</span>
//                         <span className="font-medium text-ink">
//                           {post.authorName}
//                         </span>
//                         <span className="font-mono text-[11px] text-ink-muted">
//                           · {post.readingTimeMin} min read
//                         </span>
//                         {isMostRead && (
//                           <span className="rounded-full bg-accent px-2.5 py-0.5 font-mono text-[9px] text-paper">
//                             Most Read
//                           </span>
//                         )}
//                       </div>

//                       <h2 className="font-serif text-3xl leading-[1.12] tracking-tight text-ink transition-colors duration-200 group-hover:text-accent sm:text-4xl">
//                         <Link href={`/words/${post.slug}`}>{post.title}</Link>
//                       </h2>

//                       {post.subtitle && (
//                         <p className="font-serif text-base italic text-ink-muted">
//                           {post.subtitle}
//                         </p>
//                       )}

//                       <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
//                         {post.excerpt}
//                       </p>

//                       {post.tags.length > 0 && (
//                         <div className="flex flex-wrap gap-1.5 pt-1">
//                           {post.tags.slice(0, 4).map((tag) => (
//                             <button
//                               key={tag}
//                               type="button"
//                               onClick={() =>
//                                 setSelectedTag((prev) =>
//                                   prev === tag ? null : tag,
//                                 )
//                               }
//                               className={cn(
//                                 "cursor-pointer rounded-full border px-3 py-0.5 font-mono text-[10px] transition-colors",
//                                 selectedTag === tag
//                                   ? "border-accent bg-accent text-paper"
//                                   : "border-rule bg-paper-subtle/70 text-ink-muted hover:border-accent/40 hover:text-accent",
//                               )}
//                             >
//                               #{tag}
//                             </button>
//                           ))}
//                         </div>
//                       )}

//                       <div className="flex items-center justify-between border-t border-rule/70 pt-4 text-xs uppercase tracking-[0.16em] text-ink transition-colors group-hover:text-accent">
//                         <Link
//                           href={`/words/${post.slug}`}
//                           className="inline-flex items-center gap-2 font-medium"
//                         >
//                           <BookOpen className="h-3.5 w-3.5 text-accent" />
//                           Read posting
//                         </Link>
//                         <Link
//                           href={`/words/${post.slug}`}
//                           className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted group-hover:text-accent"
//                         >
//                           NO. {String(index + 1).padStart(2, "0")}
//                           <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
//                         </Link>
//                       </div>
//                     </div>

//                     {/* RIGHT: Rounded Editorial Image Frame */}
//                     <div className="lg:col-span-5">
//                       <Link
//                         href={`/words/${post.slug}`}
//                         className="relative block aspect-4/3 w-full overflow-hidden rounded-2xl border border-rule bg-paper-subtle transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:border-accent group-hover:shadow-[0_18px_38px_-12px_rgba(27,67,50,0.22)]"
//                       >
//                         {post.cover?.url ? (
//                           <Image
//                             src={post.cover.url}
//                             alt={post.cover.altText ?? post.title}
//                             fill
//                             sizes="(max-width: 1024px) 100vw, 42vw"
//                             className="object-cover object-top grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0"
//                           />
//                         ) : (
//                           <div className="flex h-full w-full items-center justify-center p-6 text-center">
//                             <span className="font-serif text-xl italic text-ink-muted/70">
//                               {post.outletName || "Editorial Dispatch"}
//                             </span>
//                           </div>
//                         )}
//                       </Link>
//                     </div>
//                   </div>
//                 </article>
//               </RevealOnScroll>
//             );
//           })}
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Flame,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import RevealOnScroll from "@/components/RevealOnScroll";
import { usePublicWordsQuery, type WordRecord } from "@/hooks/use-words";
import { cn } from "@/lib/utils";

interface WordsArchiveClientProps {
  initialPosts?: WordRecord[];
}

type SortMode = "recent" | "most-read";

function formatDate(post: WordRecord): string {
  const raw = post.publishedAt ?? post.createdAt;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function ArchiveSkeleton() {
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-10 w-32 animate-pulse rounded-full border border-rule bg-paper-subtle"
          />
        ))}
      </div>
      <div className="space-y-6">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="grid gap-8 rounded-[2rem] border border-rule bg-paper-subtle/50 p-6 lg:grid-cols-12 lg:items-center lg:p-8"
          >
            <div className="space-y-4 lg:col-span-7">
              <div className="h-4 w-48 animate-pulse rounded-full bg-rule/70" />
              <div className="h-10 w-4/5 animate-pulse rounded-xl bg-rule/70" />
              <div className="h-4 w-full animate-pulse rounded bg-rule/50" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-rule/50" />
            </div>
            <div className="aspect-4/3 w-full animate-pulse rounded-3xl bg-rule/60 lg:col-span-5" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WordsArchiveClient({
  initialPosts,
}: WordsArchiveClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortMode>("recent");

  const {
    data: posts = [],
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = usePublicWordsQuery(
    {},
    {
      staleTime: 60_000,
      ...(initialPosts ? { initialData: initialPosts } : {}),
    },
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const post of posts) {
      if (post.category?.trim()) set.add(post.category.trim());
    }
    return ["All", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [posts]);

  const topViews = useMemo(
    () => Math.max(0, ...posts.map((p) => p.viewCount ?? 0)),
    [posts],
  );

  const totalReadMinutes = useMemo(
    () => posts.reduce((acc, p) => acc + (p.readingTimeMin ?? 0), 0),
    [posts],
  );

  const hasActiveFilters =
    selectedCategory !== "All" || Boolean(selectedTag) || Boolean(query.trim());

  const visiblePosts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = posts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" ||
        (post.category ?? "").toLowerCase() === selectedCategory.toLowerCase();

      const matchesTag =
        !selectedTag ||
        post.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase());

      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        (post.subtitle ?? "").toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));

      return matchesCategory && matchesTag && matchesQuery;
    });

    if (sortBy === "most-read") {
      return [...filtered].sort((a, b) => {
        if (b.viewCount !== a.viewCount) return b.viewCount - a.viewCount;
        return (
          new Date(b.publishedAt ?? b.createdAt).getTime() -
          new Date(a.publishedAt ?? a.createdAt).getTime()
        );
      });
    }

    return [...filtered].sort(
      (a, b) =>
        new Date(b.publishedAt ?? b.createdAt).getTime() -
        new Date(a.publishedAt ?? a.createdAt).getTime(),
    );
  }, [posts, query, selectedCategory, selectedTag, sortBy]);

  function clearFilters() {
    setSelectedCategory("All");
    setSelectedTag(null);
    setQuery("");
  }

  if (isLoading && posts.length === 0) {
    return <ArchiveSkeleton />;
  }

  if (isError) {
    return (
      <div className="rounded-[2rem] border border-rule bg-paper-subtle/60 p-10 text-center">
        <p className="font-serif text-2xl text-ink">
          Unable to load published essays
        </p>
        <p className="mt-2 text-sm text-ink-muted">
          {error?.message || "Please try refreshing the archive."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-paper transition-colors hover:bg-accent-hover"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Compact Archive Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-rule bg-paper-subtle/70 px-3 py-1">
            {posts.length} {posts.length === 1 ? "essay" : "essays"}
          </span>
          {totalReadMinutes > 0 && (
            <span className="rounded-full border border-rule bg-paper-subtle/70 px-3 py-1">
              {totalReadMinutes} min total reading
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isFetching && (
            <span className="inline-flex items-center gap-1.5 text-accent">
              <Sparkles className="h-3 w-3 animate-pulse" />
              Syncing archive…
            </span>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rule bg-paper px-3 py-1 text-ink transition-colors hover:border-accent hover:text-accent"
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Sticky Category Filter Rail + Search & Sort */}
      <div className="sticky top-20 z-20 flex flex-col gap-4 rounded-[1.75rem] border border-rule/90 bg-paper/90 p-4 shadow-lg shadow-black/[0.04] backdrop-blur-xl sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = selectedCategory === category;
            const count =
              category === "All"
                ? posts.length
                : posts.filter(
                    (p) =>
                      (p.category ?? "").toLowerCase() ===
                      category.toLowerCase(),
                  ).length;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-all duration-200",
                  active
                    ? "border-accent bg-accent text-paper shadow-xs"
                    : "border-rule bg-paper-subtle/50 text-ink hover:border-accent/50 hover:bg-paper hover:text-accent",
                )}
              >
                <span>{category}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-mono text-[10px]",
                    active
                      ? "bg-white/15 text-paper"
                      : "bg-paper text-ink-muted",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-full border border-rule bg-paper-subtle/60 p-1">
            <button
              type="button"
              onClick={() => setSortBy("recent")}
              className={cn(
                "cursor-pointer rounded-full px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
                sortBy === "recent"
                  ? "bg-ink text-paper"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              Latest
            </button>
            <button
              type="button"
              onClick={() => setSortBy("most-read")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
                sortBy === "most-read"
                  ? "bg-accent text-paper"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              <Flame className="h-3 w-3" />
              Most Read
            </button>
          </div>

          <div className="relative min-w-52 flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search essays..."
              className="h-9 w-full rounded-full border border-rule bg-paper pl-9 pr-4 text-xs text-ink placeholder:text-ink-muted/70 transition-colors focus:border-accent focus:outline-none"
            />
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
            {visiblePosts.length}{" "}
            {visiblePosts.length === 1 ? "posting" : "postings"}
          </p>
        </div>
      </div>

      {/* Active Tag Pill */}
      {selectedTag && (
        <div className="flex items-center px-1">
          <button
            type="button"
            onClick={() => setSelectedTag(null)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-accent transition-colors hover:bg-accent/15"
          >
            <span>Tag: #{selectedTag}</span>
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Split-Row Editorial Postings */}
      {visiblePosts.length === 0 ? (
        <div className="rounded-[2rem] border border-rule bg-paper-subtle/50 p-12 text-center">
          <p className="font-serif text-2xl text-ink">No matching postings</p>
          <p className="mt-1.5 text-sm text-ink-muted">
            Try another category, tag, or search term.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-rule bg-paper px-5 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent hover:text-accent"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {visiblePosts.map((post, index) => {
            const isMostRead = topViews > 0 && post.viewCount === topViews;
            const dateLabel = formatDate(post);

            return (
              <RevealOnScroll key={post.id}>
                <article className="group relative overflow-hidden rounded-[2rem] border border-rule bg-paper p-6 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/45 hover:shadow-[0_22px_50px_-24px_rgba(27,67,50,0.22)] md:p-8 lg:p-10">
                  <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
                    {/* LEFT: Metadata, Headline, Summary, Footer */}
                    <div className="space-y-4 lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs uppercase tracking-[0.16em]">
                        <Badge
                          variant="outline"
                          className="rounded-full border-accent/35 bg-accent/8 px-3 py-0.5 text-[10px] font-medium text-accent"
                        >
                          {post.category || "Essay"}
                        </Badge>
                        {dateLabel && (
                          <span className="font-mono text-ink-muted">
                            {dateLabel}
                          </span>
                        )}
                        <span className="text-rule">/</span>
                        <span className="font-medium text-ink">
                          {post.authorName}
                        </span>
                        <span className="font-mono text-[11px] text-ink-muted">
                          · {post.readingTimeMin} min read
                        </span>
                        {isMostRead && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 font-mono text-[9px] text-paper">
                            <Flame className="h-2.5 w-2.5" />
                            Most Read
                          </span>
                        )}
                      </div>

                      <h2 className="font-serif text-3xl leading-[1.12] tracking-tight text-ink transition-colors duration-200 group-hover:text-accent sm:text-4xl">
                        <Link
                          href={`/words/${post.slug}`}
                          className="focus-visible:outline-none focus-visible:underline"
                        >
                          {post.title}
                        </Link>
                      </h2>

                      {post.subtitle && (
                        <p className="font-serif text-base italic text-ink-muted">
                          {post.subtitle}
                        </p>
                      )}

                      <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
                        {post.excerpt}
                      </p>

                      {post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {post.tags.slice(0, 4).map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() =>
                                setSelectedTag((prev) =>
                                  prev === tag ? null : tag,
                                )
                              }
                              className={cn(
                                "cursor-pointer rounded-full border px-3 py-0.5 font-mono text-[10px] transition-colors",
                                selectedTag === tag
                                  ? "border-accent bg-accent text-paper"
                                  : "border-rule bg-paper-subtle/70 text-ink-muted hover:border-accent/40 hover:text-accent",
                              )}
                            >
                              #{tag}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between border-t border-rule/70 pt-4 text-xs uppercase tracking-[0.16em] text-ink transition-colors group-hover:text-accent">
                        <Link
                          href={`/words/${post.slug}`}
                          className="inline-flex items-center gap-2 font-medium"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-accent" />
                          Read posting
                        </Link>
                        <Link
                          href={`/words/${post.slug}`}
                          className="inline-flex items-center gap-1 rounded-full border border-rule/80 bg-paper-subtle/60 px-3 py-1 font-mono text-[10px] text-ink-muted transition-colors group-hover:border-accent/40 group-hover:bg-accent/10 group-hover:text-accent"
                        >
                          NO. {String(index + 1).padStart(2, "0")}
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                      </div>
                    </div>

                    {/* RIGHT: Rounded Editorial Image Frame */}
                    <div className="lg:col-span-5">
                      <Link
                        href={`/words/${post.slug}`}
                        className="relative block aspect-4/3 w-full overflow-hidden rounded-3xl border border-rule bg-paper-subtle transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:border-accent/70 group-hover:shadow-[0_18px_38px_-12px_rgba(27,67,50,0.25)]"
                      >
                        {post.cover?.url ? (
                          <Image
                            src={post.cover.url}
                            alt={post.cover.altText ?? post.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 42vw"
                            className="object-cover object-top grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center p-6 text-center">
                            <span className="font-serif text-xl italic text-ink-muted/70">
                              {post.outletName || "Editorial Dispatch"}
                            </span>
                          </div>
                        )}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              </RevealOnScroll>
            );
          })}
        </div>
      )}
    </div>
  );
}
