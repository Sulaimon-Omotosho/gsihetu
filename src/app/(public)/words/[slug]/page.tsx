import { Suspense } from "react";
import WordArticleClient from "@/components/public/WordArticleClient";

interface WordArticlePageProps {
  params: Promise<{ slug: string }>;
}

async function ArticleLoader({ params }: WordArticlePageProps) {
  const { slug } = await params;
  return <WordArticleClient slug={slug} />;
}

export function ReaderSkeleton() {
  return (
    <div className="min-h-screen w-full bg-paper px-6 py-16">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="h-72 animate-pulse rounded-[2rem] border border-rule bg-paper-subtle/80" />
        <div className="aspect-video w-full animate-pulse rounded-[2rem] border border-rule bg-paper-subtle/60" />
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="h-6 w-2/3 animate-pulse rounded-full bg-paper-subtle" />
          <div className="h-4 w-full animate-pulse rounded-full bg-paper-subtle/80" />
          <div className="h-4 w-5/6 animate-pulse rounded-full bg-paper-subtle/80" />
        </div>
      </div>
    </div>
  );
}

export default function WordArticlePage({ params }: WordArticlePageProps) {
  return (
    <Suspense fallback={<ReaderSkeleton />}>
      <ArticleLoader params={params} />
    </Suspense>
  );
}
