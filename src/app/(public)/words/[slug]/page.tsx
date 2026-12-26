import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import RevealOnScroll from "@/components/RevealOnScroll";
import CitationCopyButton from "@/components/CitationCopyButton";
import {
  getNextWordPost,
  getWordPostBySlug,
  WORD_POSTS,
} from "@/lib/words-data";
import { cn } from "@/lib/utils";

interface WordArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return WORD_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: WordArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getWordPostBySlug(slug);
  if (!post) {
    return { title: "Posting Not Found" };
  }
  return {
    title: post.topic,
    description: post.summary,
  };
}

async function WordArticleContent({ params }: WordArticlePageProps) {
  const { slug } = await params;
  const post = getWordPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const nextPost = getNextWordPost(post.slug);
  const leadParagraphs = post.paragraphs.slice(0, 2);
  const tailParagraphs = post.paragraphs.slice(2);

  return (
    <div className="w-full overflow-x-clip bg-paper text-ink">
      {/* Black Editorial Header */}
      <section className="w-full border-b border-white/15 bg-black text-white">
        <div className="mx-auto max-w-5xl px-6 py-14 md:py-20">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/words"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All postings</span>
            </Link>

            <Badge
              variant="outline"
              className="rounded-none border-white/20 bg-white/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/80"
            >
              {post.archiveRef} · Draft
            </Badge>
          </div>

          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs uppercase tracking-[0.18em] text-white/65">
              <span className="text-emerald-300">{post.category}</span>
              <span>/</span>
              <span className="font-mono">{post.date}</span>
              <span>/</span>
              <span>{post.author}</span>
              <span className="font-mono text-white/50">· {post.readTime}</span>
            </div>

            <h1 className="font-serif text-4xl leading-[1.04] tracking-tight text-white sm:text-5xl md:text-6xl">
              {post.topic}
            </h1>

            <p className="max-w-3xl font-serif text-xl leading-relaxed text-white/80 sm:text-2xl">
              {post.summary}
            </p>
          </div>
        </div>
      </section>

      {/* Article Body */}
      <article className="mx-auto max-w-5xl px-6 py-14 md:py-20">
        {/* Featured Frame */}
        <RevealOnScroll>
          <figure className="mb-14 space-y-3">
            <div className="relative aspect-video w-full overflow-hidden border border-rule bg-paper-subtle">
              <Image
                src={post.imageSrc}
                alt={post.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 960px"
                className="object-cover object-top contrast-105"
              />
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
              <span>{post.imageAlt}</span>
              <span className="font-mono">{post.archiveRef}</span>
            </figcaption>
          </figure>
        </RevealOnScroll>

        {/* Opening Paragraphs */}
        <div className="mx-auto max-w-3xl space-y-6 text-lg leading-relaxed text-ink/90">
          {leadParagraphs.map((paragraph, idx) => (
            <RevealOnScroll key={`lead-${idx}`}>
              <p>{paragraph}</p>
            </RevealOnScroll>
          ))}
        </div>

        {/* Pull Quote */}
        <RevealOnScroll>
          <blockquote className="my-14 border-y border-rule bg-paper-subtle/50 px-6 py-10 sm:px-10">
            <p className="font-serif text-2xl italic leading-snug text-ink sm:text-3xl">
              &ldquo;{post.pullQuote}&rdquo;
            </p>
            <footer className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-accent">
              — {post.pullQuoteAttribution}
            </footer>
          </blockquote>
        </RevealOnScroll>

        {/* Remaining Paragraphs */}
        {tailParagraphs.length > 0 && (
          <div className="mx-auto max-w-3xl space-y-6 text-lg leading-relaxed text-ink/90">
            {tailParagraphs.map((paragraph, idx) => (
              <RevealOnScroll key={`tail-${idx}`}>
                <p>{paragraph}</p>
              </RevealOnScroll>
            ))}
          </div>
        )}

        {/* Source Citation Box */}
        <RevealOnScroll>
          <section
            aria-label="Source citation"
            className="mx-auto mt-14 max-w-3xl space-y-3 border border-rule bg-paper-subtle/60 p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-accent">
                <FileText className="h-3.5 w-3.5" />
                Archive Citation
              </span>
              <CitationCopyButton citation={post.citation} />
            </div>
            <p className="font-mono text-xs leading-relaxed text-ink-muted">
              {post.citation}
            </p>
          </section>
        </RevealOnScroll>
      </article>

      {/* Next-Post Navigation Band */}
      <section className="w-full border-t border-rule bg-black text-white">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-8 px-6 py-14 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
              Next in Words · {nextPost.archiveRef}
            </p>
            <h2 className="font-serif text-2xl leading-snug text-white sm:text-3xl">
              {nextPost.topic}
            </h2>
            <p className="text-xs uppercase tracking-[0.16em] text-white/60">
              {nextPost.category} · {nextPost.readTime}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/words"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-none border-white/25 bg-transparent px-5 text-xs font-medium uppercase tracking-[0.16em] text-white hover:border-white hover:bg-white hover:text-black",
              )}
            >
              Index
            </Link>
            <Link
              href={`/words/${nextPost.slug}`}
              className={cn(
                buttonVariants({ size: "lg" }),
                "rounded-none bg-accent px-6 text-xs font-medium uppercase tracking-[0.16em] text-paper hover:bg-accent-hover",
              )}
            >
              Read next
              <ArrowRight className="ml-2 h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function WordArticlePage({ params }: WordArticlePageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-paper px-6 py-24 text-center text-xs uppercase tracking-[0.18em] text-ink-muted">
          Loading posting…
        </div>
      }
    >
      <WordArticleContent params={params} />
    </Suspense>
  );
}
