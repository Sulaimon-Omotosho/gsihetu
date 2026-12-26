import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ContactDeskClient from "@/components/ContactDeskClient";

export default function ContactPage() {
  return (
    <div className="w-full overflow-x-clip bg-paper text-ink">
      {/* Black Editorial Header */}
      <section className="w-full border-b border-white/15 bg-black text-white">
        <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to archive home</span>
            </Link>

            <Badge
              variant="outline"
              className="rounded-none border-white/20 bg-white/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/75"
            >
              Office &amp; Correspondence
            </Badge>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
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

            <div className="border-t border-white/15 pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/55">
                Editorial Routing
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Use the inquiry form for formal requests or the green AI card
                for quick, source-linked questions about the archive.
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
