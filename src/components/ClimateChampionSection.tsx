"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Leaf, Send, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

const climatePillars = [
  {
    index: "01",
    title: "From Hydrocarbons to Transition",
    summary:
      "Decades inside oil and gas operations turned into a pragmatic perspective on how energy systems decarbonize without halting development.",
  },
  {
    index: "02",
    title: "Quest for Green",
    summary:
      "Examining global climate policy, renewable generation, and practical transition pathways grounded in verifiable data.",
  },
  {
    index: "03",
    title: "Public Briefings & Advocacy",
    summary:
      "Championing informed dialogue across industry leaders, policymakers, and younger generations navigating climate realities.",
  },
];

const starterQuestions = [
  "What inspired Quest for Green?",
  "How does he view Africa's energy transition?",
  "What is his perspective on fossil fuels vs. renewables?",
];

export default function ClimateChampionSection() {
  const router = useRouter();
  const [question, setQuestion] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    router.push(`/ask?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <section className="relative w-full overflow-hidden border-t border-rule bg-paper py-20 text-ink">
      <div className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-accent/8 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12 lg:items-center">
        {/* Left Column: Editorial Paper Narrative */}
        <div className="space-y-8 lg:col-span-7">
          <div className="space-y-4">
            <Badge
              variant="outline"
              className="gap-1.5 rounded-full border-accent/30 bg-accent/8 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-accent"
            >
              <Leaf className="h-3 w-3" />
              Quest for Green · Climate Advocacy
            </Badge>

            <h2 className="font-serif text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl">
              The Climate Change
              <span className="block italic text-accent">Champion</span>
            </h2>

            <p className="max-w-xl text-base leading-relaxed text-ink-muted">
              Having led at the highest level of Nigeria&apos;s energy sector,
              Dr. Godswill Ihetu brings an insider&apos;s realism to the global
              climate conversation—bridging energy security, institutional
              stewardship, and a sustainable future.
            </p>
          </div>

          {/* 3 Rounded Pillars */}
          <div className="space-y-3">
            {climatePillars.map((pillar) => (
              <div
                key={pillar.index}
                className="group grid gap-2 rounded-2xl border border-rule/80 bg-paper-subtle/45 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-paper hover:shadow-[0_14px_32px_-16px_rgba(26,26,24,0.16)] sm:grid-cols-12 sm:items-start sm:gap-4"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-accent/25 bg-accent/10 font-mono text-[11px] font-medium text-accent sm:col-span-1">
                  {pillar.index}
                </span>
                <div className="space-y-1 sm:col-span-11">
                  <h3 className="font-serif text-xl text-ink transition-colors group-hover:text-accent">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {pillar.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button
              size="lg"
              className="cursor-pointer rounded-full bg-accent px-6 text-xs font-medium uppercase tracking-[0.16em] text-paper shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
            >
              <Link
                href="/books#quest-for-green"
                className="flex items-center gap-2"
              >
                Explore Quest for Green
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Right Column: Elevated AI Archive Card */}
        <div className="relative lg:col-span-5">
          <div className="pointer-events-none absolute -inset-2 rounded-[2.25rem] bg-gradient-to-br from-emerald-400/20 via-transparent to-emerald-900/25 blur-xl" />

          <Card className="relative overflow-hidden rounded-[2rem] border border-emerald-300/20 bg-gradient-to-b from-[#183a2c] via-[#12291f] to-[#0c1c15] p-0 text-white shadow-[0_28px_70px_-18px_rgba(12,28,21,0.55)]">
            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-emerald-400/15 blur-2xl" />

            <CardHeader className="relative z-10 space-y-3 border-b border-white/10 p-6 pb-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-emerald-200">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                  GSIhetu AI Archive
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 font-mono text-[10px] text-white/75">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  Ready
                </span>
              </div>

              <h3 className="font-serif text-2xl leading-snug text-white sm:text-3xl">
                Ask about Dr. Ihetu &amp; climate change
              </h3>
              <p className="text-sm leading-relaxed text-white/75">
                Get grounded answers on his NNPC tenure, arguments in{" "}
                <span className="italic text-emerald-100">Quest for Green</span>
                , and Nigeria&apos;s energy transition—linked directly to
                sources.
              </p>
            </CardHeader>

            <CardContent className="relative z-10 space-y-3.5 p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-200/70">
                Try asking
              </p>
              <div className="flex flex-col gap-2.5">
                {starterQuestions.map((prompt) => {
                  const isSelected = question === prompt;
                  return (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setQuestion(prompt)}
                      className={`group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-xs transition-all duration-200 ${
                        isSelected
                          ? "border-emerald-300/70 bg-emerald-400/15 text-white shadow-[0_0_0_1px_rgba(110,231,183,0.25)]"
                          : "border-white/12 bg-white/[0.05] text-white/85 hover:-translate-y-0.5 hover:border-emerald-300/45 hover:bg-white/[0.1] hover:text-white"
                      }`}
                    >
                      <span className="leading-snug">{prompt}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-emerald-300/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-200" />
                    </button>
                  );
                })}
              </div>
            </CardContent>

            <CardFooter className="relative z-10 border-t border-white/10 bg-black/30 p-5 backdrop-blur-md">
              <form onSubmit={handleSubmit} className="flex w-full gap-2.5">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a question about climate or his work..."
                  className="h-11 flex-1 rounded-full border border-white/15 bg-white/[0.07] px-4 text-sm text-white placeholder:text-white/45 transition-colors focus:border-emerald-300/70 focus:bg-white/[0.1] focus:outline-none"
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Ask AI"
                  className="h-11 w-11 shrink-0 cursor-pointer rounded-full bg-emerald-400 text-[#091812] shadow-sm transition-all duration-200 hover:scale-105 hover:bg-emerald-300"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  );
}
