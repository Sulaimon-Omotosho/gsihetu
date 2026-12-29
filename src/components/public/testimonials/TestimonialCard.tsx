import Link from "next/link";
import { ArrowUpRight, Quote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export interface TestimonialItem {
  author: string;
  role: string;
  platform: string;
  date: string;
  quote: string;
  sourceUrl?: string;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function TestimonialCard({
  item,
  index,
}: {
  item: TestimonialItem;
  index: number;
}) {
  const isExternal = item.sourceUrl?.startsWith("http") ?? false;
  const initials = getInitials(item.author) || "VQ";

  const isPending = /pending/i.test(item.date);

  return (
    <Card className="group relative flex h-full flex-col justify-between gap-0 overflow-hidden rounded-3xl border-rule/90 bg-linear-to-b from-paper-subtle/65 via-paper-subtle/30 to-paper p-0 shadow-none transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-accent/70 hover:bg-paper hover:shadow-[0_22px_45px_-16px_rgba(26,26,24,0.22)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-accent/6 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <CardContent className="relative z-10 space-y-5 p-6 pb-4">
        <div className="flex items-center justify-between gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-rule/80 bg-paper text-accent transition-all duration-300 group-hover:scale-105 group-hover:border-accent/50 group-hover:bg-accent group-hover:text-paper">
            <Quote className="h-4 w-4" />
          </span>
          <Badge
            variant="outline"
            className={
              isPending
                ? "rounded-full border-amber-300/80 bg-amber-50/90 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-amber-900"
                : "rounded-full border-rule/80 bg-paper/90 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted"
            }
          >
            {item.date}
          </Badge>
          ;
        </div>

        <blockquote className="font-serif text-lg leading-relaxed text-ink sm:text-[19px]">
          &ldquo;{item.quote}&rdquo;
        </blockquote>
      </CardContent>

      <CardFooter className="relative z-10 flex-col items-start px-6 pt-0 pb-6">
        <Separator className="mb-4 bg-rule/80 transition-colors duration-300 group-hover:bg-accent/40" />

        <div className="flex w-full items-end justify-between gap-3 text-xs text-ink-muted">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rule bg-paper-subtle font-mono text-[11px] font-medium text-ink transition-colors duration-300 group-hover:border-accent/50 group-hover:text-accent"
            >
              {initials}
            </span>

            <div className="min-w-0 space-y-0.5">
              <p className="truncate font-medium text-ink transition-colors duration-200 group-hover:text-accent">
                {item.author}
              </p>
              <p className="truncate text-[11px]">
                {item.role} ·{" "}
                <span className="font-medium text-ink/85">{item.platform}</span>
              </p>
            </div>
          </div>

          {item.sourceUrl && (
            <Link
              href={item.sourceUrl}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              aria-label={`Verify quote ${index + 1} by ${item.author}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rule/80 bg-paper px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent transition-all duration-200 hover:border-accent hover:bg-accent hover:text-paper"
            >
              <span>Source</span>
              <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
