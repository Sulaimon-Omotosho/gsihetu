import { cacheLife } from "next/dist/server/use-cache/cache-life";
import Link from "next/link";

const archiveLinks = [
  { href: "/story", label: "Story" },
  { href: "/career", label: "Career" },
  { href: "/nnpc", label: "NNPC Era" },
  { href: "/honours", label: "Honours" },
  { href: "/books", label: "Books" },
  { href: "/media", label: "Media" },
  { href: "/words", label: "Words" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/quest-for-green", label: "Quest for Green" },
  { href: "/ask", label: "Ask a question" },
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
    <footer className="w-full border-t border-rule bg-paper-subtle/50 text-ink">
      {/* Main Footer Block */}
      <div className="mx-auto px-15 pt-5">
        {/* Top Row: Identity + Closing Sign-off */}
        <div className="flex flex-col justify-between gap-10 border-b border-rule pb-12 md:flex-row md:items-end">
          <div className="max-w-sm space-y-3">
            <Link
              href="/"
              className="font-serif text-3xl tracking-tight text-ink transition-colors hover:text-accent"
            >
              Dr. Godswill Sunday Ihetu
            </Link>
            <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              Oil Veteran · Executive · Author
            </p>
            <p className="text-sm leading-relaxed text-ink-muted">
              A documented archive on the career, public service, and
              publications of Dr. Godswill Sunday Ihetu.
            </p>
          </div>

          <div className="md:text-right">
            <p className="font-serif text-2xl italic text-ink md:text-3xl">
              Clarity endures.
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-ink-muted">
              — GSIhetu
            </p>
          </div>
        </div>

        {/* Middle Row: Archive Index Links */}
        <nav
          aria-label="Footer navigation"
          className="border-b border-rule py-10"
        >
          <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-ink-muted">
            {archiveLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Socials Row */}
        <div className="flex flex-col items-start justify-between gap-6 py-8 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-ink"
              >
                {social.label}
              </a>
            ))}
          </div>

          <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
            Lagos, Nigeria
          </p>
        </div>
      </div>

      {/* Bottom Legal & Sourcing Strip */}
      <div className="w-full border-t border-rule/80 bg-paper pb-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-5 text-xs text-ink-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {year} GSIhetu. Photographs are credited where they appear.
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/press#sourcing"
              className="underline decoration-rule underline-offset-4 transition-colors hover:text-ink"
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