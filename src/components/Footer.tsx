import { cacheLife } from "next/dist/server/use-cache/cache-life";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

const archiveLinks = [
  { href: "/story", label: "Story" },
  { href: "/books", label: "Books" },
  { href: "/words", label: "Words" },
  { href: "/quest-for-green", label: "Quest for Green" },
  { href: "/press", label: "Press" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
];

const socialLinks = [
  { href: "https://x.com", label: "X" },
  { href: "https://linkedin.com", label: "LinkedIn" },
  { href: "https://facebook.com", label: "Facebook" },
  { href: "https://instagram.com", label: "Instagram" },
  { href: "https://youtube.com", label: "YouTube" },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function Footer() {
  const year = await getCurrentYear();

  return (
    <footer className="relative w-full overflow-hidden border-t border-rule bg-linear-to-b from-paper-subtle/50 via-paper-subtle/75 to-paper text-ink">
      <div className="pointer-events-none absolute -top-24 left-1/3 h-64 w-64 rounded-full bg-accent/8 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-6 pt-12 pb-8">
        {/* Main Rounded Footer Surface */}
        <div className="rounded-[2rem] border border-rule/90 bg-paper/90 p-6 shadow-[0_20px_50px_-28px_rgba(26,26,24,0.22)] backdrop-blur-xs sm:p-8 md:p-10">
          {/* Top Row: Identity + Closing Sign-off */}
          <div className="flex flex-col justify-between gap-8 border-b border-rule/80 pb-8 md:flex-row md:items-end">
            <div className="max-w-md space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-rule/80 bg-paper-subtle/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>Oil Veteran · Executive · Author</span>
              </div>

              <Link
                href="/"
                className="block font-serif text-3xl tracking-tight text-ink transition-colors duration-200 hover:text-accent sm:text-4xl"
              >
                Dr. Godswill Sunday Ihetu
              </Link>

              <p className="text-sm leading-relaxed text-ink-muted">
                A documented archive on the career, public service, and
                publications of Dr. Godswill Sunday Ihetu.
              </p>
            </div>

            <div className="rounded-2xl border border-rule/70 bg-paper-subtle/55 px-5 py-4 md:text-right">
              <p className="font-serif text-2xl italic text-ink md:text-3xl">
                Clarity endures.
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                <Sparkles className="h-3 w-3 text-accent" />
                <span>GSIhetu Archive</span>
              </p>
            </div>
          </div>

          {/* Middle Row: Archive Index Pills */}
          <nav
            aria-label="Footer navigation"
            className="border-b border-rule/80 py-6"
          >
            <ul className="flex flex-wrap gap-2">
              {archiveLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center rounded-full border border-rule/80 bg-paper-subtle/45 px-4 py-1.5 text-xs font-medium tracking-[0.06em] text-ink-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-paper hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Socials & Location Row */}
          <div className="flex flex-col items-start justify-between gap-4 pt-6 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 rounded-full border border-rule/80 bg-paper px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-paper"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ))}
            </div>

            <span className="inline-flex items-center rounded-full border border-rule/80 bg-paper-subtle/70 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              Lagos, Nigeria
            </span>
          </div>
        </div>

        {/* Bottom Legal & Sourcing Strip */}
        <div className="mt-5 flex flex-col gap-3 px-2 text-xs text-ink-muted md:flex-row md:items-center md:justify-between">
          <p>© {year} GSIhetu. Photographs are credited where they appear.</p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/press#sourcing"
              className="underline decoration-rule underline-offset-4 transition-colors hover:text-accent"
            >
              Every fact on this site is sourced.
            </Link>
            <span>Designed &amp; built for the official office.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
