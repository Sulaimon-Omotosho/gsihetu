"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Send,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import RevealOnScroll from "@/components/RevealOnScroll";
import { cn } from "@/lib/utils";

const inquiryTypes = [
  "Speaking & Keynotes",
  "Press & Interviews",
  "Quest for Green",
  "Archive & Research",
  "General Inquiry",
] as const;

const starterQuestions = [
  "How do I request Dr. Ihetu for a keynote?",
  "Where can I find verified press excerpts?",
  "What is the core thesis of Quest for Green?",
];

const officeMeta = [
  {
    icon: Mail,
    label: "Press & Office",
    value: "office@gsihetu.com",
    sub: "Replace with active inbox",
  },
  {
    icon: MapPin,
    label: "Base",
    value: "Lagos, Nigeria",
    sub: "Remote & international requests",
  },
  {
    icon: Clock,
    label: "Response Window",
    value: "2–3 business days",
    sub: "For formal inquiries",
  },
];

export default function ContactDeskClient() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<
    (typeof inquiryTypes)[number]
  >("Speaking & Keynotes");
  const [submitted, setSubmitted] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Wire this to your email / API route (/api/contact) when ready
    setSubmitted(true);
  }

  function handleAiSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = aiQuestion.trim();
    if (!trimmed) return;
    router.push(`/ask?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      {/* LEFT: Formal Inquiry Desk */}
      <div className="space-y-8 lg:col-span-7">
        <RevealOnScroll>
          <div className="rounded-[2rem] border border-rule/90 bg-paper p-6 shadow-[0_20px_50px_-28px_rgba(26,26,24,0.2)] transition-shadow duration-300 hover:shadow-[0_24px_56px_-24px_rgba(26,26,24,0.24)] sm:p-10">
            {submitted ? (
              <div className="space-y-5 py-10 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent shadow-xs">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <div className="space-y-2">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-accent">
                    Correspondence Logged
                  </p>
                  <h2 className="font-serif text-3xl text-ink sm:text-4xl">
                    Thank you for reaching out
                  </h2>
                  <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-muted">
                    Your{" "}
                    <span className="font-medium text-ink">{selectedType}</span>{" "}
                    message has been queued. Connect this form to{" "}
                    <code className="rounded-md border border-rule bg-paper-subtle px-1.5 py-0.5 font-mono text-xs text-accent">
                      /api/contact
                    </code>{" "}
                    to deliver live emails to the office desk.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmitted(false)}
                  className="cursor-pointer rounded-full border-ink/80 px-6 text-xs font-medium uppercase tracking-[0.16em] text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-paper"
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-7">
                <div className="space-y-2 border-b border-rule/80 pb-5">
                  <p className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/8 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-accent">
                    Direct Correspondence
                  </p>
                  <h2 className="pt-1 font-serif text-3xl text-ink sm:text-4xl">
                    Send an official inquiry
                  </h2>
                </div>

                {/* Inquiry Type Selector */}
                <div className="space-y-2.5">
                  <label className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
                    Nature of Inquiry
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {inquiryTypes.map((type) => {
                      const active = selectedType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setSelectedType(type)}
                          className={cn(
                            "cursor-pointer rounded-full border px-4 py-2 text-xs font-medium tracking-[0.06em] transition-all duration-200",
                            active
                              ? "border-accent bg-accent text-paper shadow-xs"
                              : "border-rule bg-paper-subtle/50 text-ink hover:border-accent/60 hover:bg-paper hover:text-accent",
                          )}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Email */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-name"
                      className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      placeholder="Your full name"
                      className="h-11 w-full rounded-full border border-rule bg-paper-subtle/40 px-4 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:bg-paper focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-email"
                      className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      placeholder="you@organization.com"
                      className="h-11 w-full rounded-full border border-rule bg-paper-subtle/40 px-4 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:bg-paper focus:outline-none"
                    />
                  </div>
                </div>

                {/* Organization & Subject */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-org"
                      className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted"
                    >
                      Organization / Outlet
                    </label>
                    <input
                      id="contact-org"
                      name="organization"
                      type="text"
                      placeholder="Optional"
                      className="h-11 w-full rounded-full border border-rule bg-paper-subtle/40 px-4 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:bg-paper focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-subject"
                      className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      placeholder="Brief subject line"
                      className="h-11 w-full rounded-full border border-rule bg-paper-subtle/40 px-4 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:bg-paper focus:outline-none"
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <label
                    htmlFor="contact-message"
                    className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    placeholder="Include dates, context, or specific archive questions..."
                    className="w-full rounded-3xl border border-rule bg-paper-subtle/40 p-4 text-sm leading-relaxed text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:bg-paper focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule/70 pt-5">
                  <p className="text-xs text-ink-muted">
                    Routed under{" "}
                    <span className="rounded-full bg-paper-subtle px-2.5 py-0.5 font-medium text-ink">
                      {selectedType}
                    </span>
                  </p>
                  <Button
                    type="submit"
                    size="lg"
                    className="cursor-pointer rounded-full bg-accent px-7 text-xs font-medium uppercase tracking-[0.16em] text-paper shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
                  >
                    <span>Send correspondence</span>
                    <Send className="ml-2 h-3.5 w-3.5" />
                  </Button>
                </div>
              </form>
            )}
          </div>
        </RevealOnScroll>

        {/* Office / Desk Metadata Strip */}
        <RevealOnScroll>
          <div className="grid gap-4 sm:grid-cols-3">
            {officeMeta.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="group rounded-3xl border border-rule/90 bg-paper-subtle/45 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/60 hover:bg-paper hover:shadow-[0_16px_32px_-16px_rgba(26,26,24,0.16)]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/25 bg-accent/10 text-accent transition-colors duration-200 group-hover:bg-accent group-hover:text-paper">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
                    {item.label}
                  </p>
                  <p className="mt-1 font-serif text-lg text-ink">
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">{item.sub}</p>
                </div>
              );
            })}
          </div>
        </RevealOnScroll>
      </div>

      {/* RIGHT: Elevated Forest-Green AI Archive Assistant */}
      <aside className="relative lg:sticky lg:top-28 lg:col-span-5">
        <RevealOnScroll>
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 rounded-[2.25rem] bg-gradient-to-br from-emerald-400/20 via-transparent to-emerald-900/25 blur-xl"
            />

            <Card className="relative overflow-hidden rounded-[2rem] border border-emerald-300/20 bg-gradient-to-b from-[#183a2c] via-[#12291f] to-[#0c1c15] p-0 text-white shadow-[0_28px_70px_-18px_rgba(12,28,21,0.55)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-emerald-400/15 blur-2xl"
              />

              <CardHeader className="relative z-10 space-y-3 border-b border-white/10 p-6 pb-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-emerald-200">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                    GSIhetu AI Desk
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 font-mono text-[10px] text-white/75">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    Instant Q&amp;A
                  </span>
                </div>

                <h2 className="font-serif text-2xl leading-snug text-white sm:text-3xl">
                  Need an immediate answer?
                </h2>
                <p className="text-sm leading-relaxed text-white/75">
                  Before sending a message, ask the AI archive about Dr.
                  Ihetu&apos;s tenure, press appearances, or{" "}
                  <span className="italic text-emerald-100">
                    Quest for Green
                  </span>
                  .
                </p>
              </CardHeader>

              <CardContent className="relative z-10 space-y-3.5 p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-200/70">
                  Common questions
                </p>
                <div className="flex flex-col gap-2.5">
                  {starterQuestions.map((prompt) => {
                    const isSelected = aiQuestion === prompt;
                    return (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => setAiQuestion(prompt)}
                        className={cn(
                          "group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-xs transition-all duration-200",
                          isSelected
                            ? "border-emerald-300/70 bg-emerald-400/15 text-white shadow-[0_0_0_1px_rgba(110,231,183,0.25)]"
                            : "border-white/12 bg-white/[0.05] text-white/85 hover:-translate-y-0.5 hover:border-emerald-300/45 hover:bg-white/[0.1] hover:text-white",
                        )}
                      >
                        <span className="leading-snug">{prompt}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-emerald-300/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-200" />
                      </button>
                    );
                  })}
                </div>
              </CardContent>

              <CardFooter className="relative z-10 flex-col gap-3 border-t border-white/10 bg-black/30 p-5 backdrop-blur-md">
                <form onSubmit={handleAiSubmit} className="flex w-full gap-2.5">
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    placeholder="Ask the archive..."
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

                <Link
                  href="/press"
                  className="inline-flex w-full items-center justify-between rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/70 transition-colors hover:border-emerald-300/40 hover:text-emerald-200"
                >
                  <span>Or browse the press dossier</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </CardFooter>
            </Card>
          </div>
        </RevealOnScroll>
      </aside>
    </div>
  );
}
