import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ContactDeskClient from "@/components/ContactDeskClient";

export default function ContactPage() {
  return (
    <div className="w-full overflow-x-clip bg-paper text-ink">
      {/* Rounded Dark Editorial Header */}
      <section className="relative w-full overflow-hidden border-b border-white/15 bg-[#090d0b] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/3 h-80 w-80 rounded-full bg-emerald-400/12 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-6 py-14 md:py-20">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/80 backdrop-blur-xs transition-all duration-300 hover:-translate-x-0.5 hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to archive home</span>
            </Link>

            <Badge
              variant="outline"
              className="inline-flex items-center gap-1.5 rounded-full border-emerald-300/30 bg-emerald-400/10 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-200 backdrop-blur-xs"
            >
              <Sparkles className="h-3 w-3" />
              Office &amp; Correspondence
            </Badge>
          </div>

          <div className="grid gap-8 rounded-[2rem] border border-white/12 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-10 lg:grid-cols-12 lg:items-end">
            <div className="space-y-4 lg:col-span-8">
              <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-white sm:text-6xl md:text-7xl">
                Contact{" "}
                <span className="italic text-emerald-300">the desk</span>
              </h1>
              <p className="max-w-2xl font-serif text-xl leading-relaxed text-white/80 sm:text-2xl">
                For speaking invitations, press inquiries,{" "}
                <span className="italic text-white">Quest for Green</span>{" "}
                correspondence, or archive verification requests.
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-black/35 p-5 backdrop-blur-xs lg:col-span-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-300/90">
                Editorial Routing
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Use the inquiry form for formal requests or the AI desk for
                instant, source-linked answers about the archive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Contact Desk */}
      <main className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <ContactDeskClient />
      </main>
    </div>
  );
}
