"use client";

import Link from "next/link";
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
import router from "next/router";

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
  const [question, setQuestion] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    // Wire this to your AI route (/api/ask) or modal drawer when ready
    router.push(`/ask?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <section className="w-full border-t border-rule bg-paper py-20 text-ink">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12 lg:items-center">
        {/* Left Column: Matches the rest of the site's editorial paper theme */}
        <div className="space-y-8 lg:col-span-7">
          <div className="space-y-4">
            <Badge
              variant="outline"
              className="gap-1.5 rounded-none border-accent/30 bg-accent/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-accent"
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

          {/* 3 Clean Pillars */}
          <div className="divide-y divide-rule border-t border-b border-rule">
            {climatePillars.map((pillar) => (
              <div
                key={pillar.index}
                className="grid gap-2 py-5 sm:grid-cols-12 sm:gap-4"
              >
                <span className="font-mono text-xs text-accent sm:col-span-1 sm:pt-1">
                  {pillar.index}
                </span>
                <div className="space-y-1 sm:col-span-11">
                  <h3 className="font-serif text-xl text-ink">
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
              className="rounded-none cursor-pointer bg-accent px-2 text-xs font-medium uppercase tracking-[0.16em] text-paper hover:bg-accent-hover"
            >
              <Link
                href="/books#quest-for-green"
                className="flex items-center gap-1.5"
              >
                Explore Quest for Green
                <ArrowUpRight className="ml-2 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Right Column: Forest-Green AI Assistant Card */}
        <div className="lg:col-span-5">
          <Card className="overflow-hidden rounded-2xl border border-[#1b4332] bg-[#132a20] p-0 text-white shadow-[0_24px_60px_-15px_rgba(19,42,32,0.35)]">
            <CardHeader className="space-y-3 border-b border-white/10 p-6 pb-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  GSIhetu AI Archive
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-white/60">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Ready to connect
                </span>
              </div>

              <h3 className="font-serif text-2xl leading-snug text-white sm:text-3xl">
                Ask about Dr. Ihetu &amp; climate change
              </h3>
              <p className="text-sm leading-relaxed text-white/75">
                Get grounded answers on his NNPC tenure, arguments in{" "}
                <span className="italic text-white">Quest for Green</span>, and
                Nigeria&apos;s energy transition—linked directly to sources.
              </p>
            </CardHeader>

            <CardContent className="space-y-4 p-6">
              <p className="text-[11px] uppercase tracking-[0.16em] text-white/50">
                Try asking
              </p>
              <div className="flex flex-col gap-2">
                {starterQuestions.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setQuestion(prompt)}
                    className="group flex items-center justify-between border border-white/15 bg-white/5 px-4 py-2.5 text-left text-xs text-white/85 transition-all duration-200 hover:border-emerald-400/50 hover:bg-white/10 hover:text-white"
                  >
                    <span>{prompt}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-300" />
                  </button>
                ))}
              </div>
            </CardContent>

            <CardFooter className="border-t border-white/10 bg-black/20 p-5">
              <form onSubmit={handleSubmit} className="flex w-full gap-2">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a question about climate or his work..."
                  className="h-11 flex-1 rounded-none border border-white/20 bg-white/5 px-3.5 text-sm text-white placeholder:text-white/45 focus:border-emerald-400 focus:outline-none"
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Ask AI"
                  className="h-11 w-11 shrink-0 rounded-none bg-emerald-500 text-black hover:bg-emerald-400"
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
