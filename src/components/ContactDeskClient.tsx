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
    <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
      {/* LEFT: Formal Inquiry Desk */}
      <div className="space-y-10 lg:col-span-7">
        <RevealOnScroll>
          <div className="border border-rule bg-paper p-6 transition-shadow duration-300 hover:shadow-[0_18px_38px_-14px_rgba(26,26,24,0.12)] sm:p-10">
            {submitted ? (
              <div className="space-y-5 py-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
                    Correspondence Logged
                  </p>
                  <h2 className="font-serif text-3xl text-ink">
                    Thank you for reaching out
                  </h2>
                  <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-muted">
                    Your{" "}
                    <span className="font-medium text-ink">{selectedType}</span>{" "}
                    message has been queued. Connect this form to{" "}
                    <code className="bg-paper-subtle px-1.5 py-0.5 font-mono text-xs">
                      /api/contact
                    </code>{" "}
                    to deliver live emails to the office desk.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmitted(false)}
                  className="rounded-none border-ink px-6 text-xs font-medium uppercase tracking-[0.16em] text-ink hover:border-accent hover:bg-accent hover:text-paper"
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-7">
                <div className="space-y-2 border-b border-rule pb-5">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
                    Direct Correspondence
                  </p>
                  <h2 className="font-serif text-3xl text-ink sm:text-4xl">
                    Send an official inquiry
                  </h2>
                </div>

                {/* Inquiry Type Selector */}
                <div className="space-y-2.5">
                  <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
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
                            "border px-3.5 py-2 text-xs uppercase tracking-[0.12em] transition-all duration-200",
                            active
                              ? "border-accent bg-accent text-paper"
                              : "border-rule bg-paper-subtle/40 text-ink hover:border-accent hover:text-accent",
                          )}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Email */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-name"
                      className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      placeholder="Your full name"
                      className="h-11 w-full rounded-none border border-rule bg-paper-subtle/30 px-3.5 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:bg-paper focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-email"
                      className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      placeholder="you@organization.com"
                      className="h-11 w-full rounded-none border border-rule bg-paper-subtle/30 px-3.5 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:bg-paper focus:outline-none"
                    />
                  </div>
                </div>

                {/* Organization & Subject */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-org"
                      className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted"
                    >
                      Organization / Outlet
                    </label>
                    <input
                      id="contact-org"
                      name="organization"
                      type="text"
                      placeholder="Optional"
                      className="h-11 w-full rounded-none border border-rule bg-paper-subtle/30 px-3.5 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:bg-paper focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-subject"
                      className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      placeholder="Brief subject line"
                      className="h-11 w-full rounded-none border border-rule bg-paper-subtle/30 px-3.5 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:bg-paper focus:outline-none"
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <label
                    htmlFor="contact-message"
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    placeholder="Include dates, context, or specific archive questions..."
                    className="w-full rounded-none border border-rule bg-paper-subtle/30 p-3.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:bg-paper focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <p className="text-xs text-ink-muted">
                    Routed under{" "}
                    <span className="font-medium text-ink">{selectedType}</span>
                  </p>
                  <Button
                    type="submit"
                    size="lg"
                    className="rounded-none bg-accent px-7 text-xs font-medium uppercase tracking-[0.16em] text-paper transition-transform duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
                  >
                    Send correspondence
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
            {[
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
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="group border border-rule bg-paper-subtle/40 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:bg-paper hover:shadow-[0_14px_28px_-12px_rgba(26,26,24,0.14)]"
                >
                  <Icon className="h-4 w-4 text-accent" />
                  <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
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

      {/* RIGHT: Forest-Green AI Archive Assistant */}
      <aside className="lg:sticky lg:top-28 lg:col-span-5">
        <RevealOnScroll>
          <Card className="overflow-hidden rounded-2xl border border-[#1b4332] bg-[#132a20] p-0 text-white shadow-[0_24px_60px_-15px_rgba(19,42,32,0.38)]">
            <CardHeader className="space-y-3 border-b border-white/10 p-6 pb-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  GSIhetu AI Desk
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-white/65">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Instant Q&amp;A
                </span>
              </div>

              <h2 className="font-serif text-2xl leading-snug text-white sm:text-3xl">
                Need an immediate answer?
              </h2>
              <p className="text-sm leading-relaxed text-white/75">
                Before sending a message, ask the AI archive about Dr.
                Ihetu&apos;s tenure, press appearances, or{" "}
                <span className="italic text-white">Quest for Green</span>.
              </p>
            </CardHeader>

            <CardContent className="space-y-4 p-6">
              <p className="text-[11px] uppercase tracking-[0.16em] text-white/50">
                Common questions
              </p>
              <div className="flex flex-col gap-2">
                {starterQuestions.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setAiQuestion(prompt)}
                    className="group flex items-center justify-between border border-white/15 bg-white/5 px-4 py-2.5 text-left text-xs text-white/85 transition-all duration-200 hover:border-emerald-400/50 hover:bg-white/10 hover:text-white"
                  >
                    <span>{prompt}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-300" />
                  </button>
                ))}
              </div>
            </CardContent>

            <CardFooter className="flex-col gap-3 border-t border-white/10 bg-black/20 p-5">
              <form onSubmit={handleAiSubmit} className="flex w-full gap-2">
                <input
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Ask the archive..."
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

              <Link
                href="/press"
                className="inline-flex w-full items-center justify-between pt-1 text-[11px] uppercase tracking-[0.16em] text-white/60 transition-colors hover:text-emerald-300"
              >
                <span>Or browse the press dossier</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </CardFooter>
          </Card>
        </RevealOnScroll>
      </aside>
    </div>
  );
}
