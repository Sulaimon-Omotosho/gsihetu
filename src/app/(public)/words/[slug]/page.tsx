import { Suspense } from "react";
import WordArticleClient from "@/components/public/WordArticleClient";

interface WordArticlePageProps {
  params: Promise<{ slug: string }>;
}

async function ArticleLoader({ params }: WordArticlePageProps) {
  const { slug } = await params;
  return <WordArticleClient slug={slug} />;
}

export default function WordArticlePage({ params }: WordArticlePageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-paper px-6 py-20">
          <div className="mx-auto max-w-5xl space-y-8">
            <div className="h-64 animate-pulse rounded-3xl border border-rule bg-paper-subtle" />
            <div className="h-96 animate-pulse rounded-3xl border border-rule bg-paper-subtle/70" />
          </div>
        </div>
      }
    >
      <ArticleLoader params={params} />
    </Suspense>
  );
}
