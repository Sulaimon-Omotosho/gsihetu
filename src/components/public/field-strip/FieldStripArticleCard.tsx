import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export interface FieldStripArticle {
  id: string;
  title: string;
  publication: string;
  date: string;
  excerpt: string;
  href: string;
  imageSrc?: string | null;
}

export function FieldStripArticleCard({
  article,
  index,
}: {
  article: FieldStripArticle;
  index: number;
}) {
  const isExternal = article.href.startsWith("http");

  return (
    <Link
      href={article.href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="group block h-full focus:outline-none"
    >
      <Card className="relative flex h-full flex-col justify-between gap-0 overflow-hidden rounded-[2rem] border-rule/90 bg-gradient-to-b from-paper-subtle/50 via-paper-subtle/20 to-paper p-0 shadow-2xs transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:border-accent/65 group-hover:bg-paper group-hover:shadow-[0_22px_48px_-18px_rgba(26,26,24,0.22)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-accent/[0.06] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div>
          {article.imageSrc && (
            <div className="relative aspect-video w-full overflow-hidden border-b border-rule/70 bg-paper-subtle">
              <Image
                src={article.imageSrc}
                alt={article.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-top grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </div>
          )}

          <CardHeader className="relative z-10 space-y-2.5 p-5 pb-2">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
              <span className="truncate rounded-full border border-accent/25 bg-accent/8 px-3 py-0.5 font-medium text-accent">
                {article.publication}
              </span>
              <span className="shrink-0">{article.date}</span>
            </div>

            <h3 className="font-serif text-xl leading-snug text-ink transition-colors duration-200 group-hover:text-accent">
              {article.title}
            </h3>
          </CardHeader>

          <CardContent className="relative z-10 px-5 pt-1 pb-4">
            <p className="line-clamp-3 text-sm leading-relaxed text-ink-muted">
              {article.excerpt}
            </p>
          </CardContent>
        </div>

        <CardFooter className="relative z-10 flex items-center justify-between border-t border-rule/70 bg-paper-subtle/40 px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted transition-colors duration-200 group-hover:bg-paper-subtle/80 group-hover:text-ink">
          <span className="rounded-full border border-rule/70 bg-paper/85 px-2.5 py-0.5">
            0{index + 1} · Read dispatch
          </span>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-rule/80 bg-paper text-ink transition-all duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-paper">
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
