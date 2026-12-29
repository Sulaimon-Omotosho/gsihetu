import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { TestimonialCard, type TestimonialItem } from "./TestimonialCard";

interface TestimonialsBandProps {
  items: TestimonialItem[];
  eyebrow?: string;
  headline?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function TestimonialsBand({
  items,
  eyebrow = "Testimonials",
  headline = "What people said of him",
  ctaLabel = "Read all the testimonials",
  ctaHref = "/press",
}: TestimonialsBandProps) {
  return (
    <section className="border-t border-rule py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-rule/80 bg-paper-subtle/70 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-ink-muted">
            <Sparkles className="h-3 w-3 text-accent" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="font-serif text-3xl text-ink md:text-4xl">
            {headline}
          </h2>
        </div>

        <Link
          href={ctaHref}
          className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-4 py-2 text-xs uppercase tracking-[0.16em] text-ink transition-all duration-300 hover:border-ink hover:bg-paper-subtle"
        >
          <span>{ctaLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {items.map((item, index) => (
          <TestimonialCard
            key={`${item.author}-${item.date}-${index}`}
            item={item}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}
