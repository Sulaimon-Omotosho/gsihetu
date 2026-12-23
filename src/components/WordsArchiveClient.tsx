"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import RevealOnScroll from "@/components/RevealOnScroll";
import { cn } from "@/lib/utils";

export type WordCategory =
  | "Climate & Transition"
  | "Energy Leadership"
  | "Dispatches";

export interface WordPost {
  id: string;
  slug: string;
  topic: string;
  date: string;
  author: string;
  summary: string;
  category: WordCategory;
  readTime: string;
  imageSrc: string;
  imageAlt: string;
}

type FilterKey = "All" | WordCategory;

const filters: FilterKey[] = [
  "All",
  "Climate & Transition",
  "Energy Leadership",
  "Dispatches",
];

export default function WordsArchiveClient({ posts }: { posts: WordPost[] }) {
  const [selectedCategory, setSelectedCategory] = useState<FilterKey>("All");

  const visiblePosts =
    selectedCategory === "All"
      ? posts
      : posts.filter((post) => post.category === selectedCategory);

  return (
    <div className="space-y-12">
      {/* Category Filter Rail */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div className="flex flex-wrap gap-2">
          {filters.map((category) => {
            const active = selectedCategory === category;
            const count =
              category === "All"
                ? posts.length
                : posts.filter((p) => p.category === category).length;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "inline-flex items-center gap-2 border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                  active
                    ? "border-accent bg-accent text-paper"
                    : "border-rule bg-paper-subtle/40 text-ink hover:border-accent hover:text-accent",
                )}
              >
                <span>{category}</span>
                <span
                  className={cn(
                    "font-mono text-[10px]",
                    active ? "text-paper/80" : "text-ink-muted",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
          {visiblePosts.length}{" "}
          {visiblePosts.length === 1 ? "posting" : "postings"}
        </p>
      </div>

      {/* Left Details / Right Image Postings */}
      <div className="divide-y divide-rule border-t border-b border-rule">
        {visiblePosts.map((post, index) => (
          <RevealOnScroll key={post.id}>
            <article className="group py-12 md:py-16">
              <Link
                href={`/words/${post.slug}`}
                className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12"
              >
                {/* LEFT: Topic, Date, Author, Summary */}
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs uppercase tracking-[0.16em]">
                    <Badge
                      variant="outline"
                      className="rounded-none border-accent/35 bg-accent/5 px-2.5 py-0.5 text-[10px] font-medium text-accent"
                    >
                      {post.category}
                    </Badge>
                    <span className="font-mono text-ink-muted">
                      {post.date}
                    </span>
                    <span className="text-rule">/</span>
                    <span className="font-medium text-ink">{post.author}</span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      · {post.readTime}
                    </span>
                  </div>

                  <h2 className="font-serif text-3xl leading-[1.12] tracking-tight text-ink transition-colors duration-200 group-hover:text-accent sm:text-4xl">
                    {post.topic}
                  </h2>

                  <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
                    {post.summary}
                  </p>

                  <div className="flex items-center justify-between border-t border-rule/70 pt-4 text-xs uppercase tracking-[0.16em] text-ink transition-colors group-hover:text-accent">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <BookOpen className="h-3.5 w-3.5 text-accent" />
                      Read posting
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted group-hover:text-accent">
                      NO. {String(index + 1).padStart(2, "0")}
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>

                {/* RIGHT: Editorial Image Frame */}
                <div className="lg:col-span-5">
                  <div className="relative aspect-4/3 w-full overflow-hidden border border-rule bg-paper-subtle transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:border-accent group-hover:shadow-[0_18px_38px_-12px_rgba(26,26,24,0.2)]">
                    <Image
                      src={post.imageSrc}
                      alt={post.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover object-top grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0"
                    />
                  </div>
                </div>
              </Link>
            </article>
          </RevealOnScroll>
        ))}
      </div>
    </div>
  );
}
