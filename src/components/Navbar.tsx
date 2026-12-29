"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const primaryLinks = [
  { href: "/", label: "Home" },
  { href: "/story", label: "Story" },
  { href: "/books", label: "Books" },
  { href: "/words", label: "Words" },
  { href: "/press", label: "Press" },
  { href: "/contact", label: "Contact" },
];

const utilityLinks = [
  { href: "/books#quest-for-green", label: "Quest for Green" },
  { href: "/press#kit", label: "Press Kit" },
  { href: "/contact#speaking", label: "Speaking Inquiries" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full px-4 pt-3 sm:px-6">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between rounded-full border border-rule/85 bg-paper/85 px-4 shadow-[0_12px_32px_-20px_rgba(26,26,24,0.35)] backdrop-blur-xl sm:px-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-full px-2 py-1 font-serif text-xl font-medium tracking-tight text-ink transition-colors duration-200 hover:text-accent"
        >
          <span className="h-2 w-2 rounded-full bg-accent" />
          <span>GSIhetu</span>
        </Link>

        {/* Compact Desktop Route Pills */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {primaryLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium tracking-[0.06em] transition-all duration-200 ${
                  isActive
                    ? "bg-ink text-paper shadow-2xs"
                    : "text-ink-muted hover:bg-paper-subtle/80 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/ask"
            className="hidden items-center gap-1.5 rounded-full border border-accent/25 bg-accent/8 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent transition-all duration-200 hover:border-accent hover:bg-accent hover:text-paper sm:inline-flex"
          >
            <Sparkles className="h-3 w-3" />
            <span>Ask AI</span>
          </Link>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 cursor-pointer gap-2 rounded-full border-rule/90 bg-paper px-4 text-[11px] font-medium uppercase tracking-[0.18em] text-ink shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:bg-paper-subtle"
                />
              }
            >
              <span>Menu</span>
              <Menu className="h-3.5 w-3.5" />
            </DialogTrigger>

            {/* Full-screen rounded editorial split overlay */}
            <DialogContent
              showCloseButton={false}
              className="inset-0 top-0 left-0 h-dvh w-screen max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-none border-0 bg-[#090d0b] p-0 text-white shadow-none duration-300 data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 sm:max-w-none"
            >
              <DialogTitle className="sr-only">Site navigation</DialogTitle>

              {/* Ambient emerald glow */}
              <div className="pointer-events-none absolute -top-28 left-1/4 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

              {/* Right-side framed portrait with left-to-right fade */}
              <div className="pointer-events-none absolute inset-y-4 right-4 hidden w-full md:block md:w-[58%]">
                <div className="relative h-full w-full overflow-hidden rounded-[2.25rem] border border-white/12">
                  <Image
                    src="/assets/image5.jpg"
                    alt="Dr. Godswill Sunday Ihetu"
                    fill
                    sizes="58vw"
                    className="object-cover object-top opacity-80 grayscale"
                  />
                  <div className="absolute inset-0 bg-linear-to-r from-[#090d0b] via-[#090d0b]/60 to-transparent" />
                  <div className="absolute inset-0 bg-linear-to-b from-[#090d0b]/45 via-transparent to-[#090d0b]/65" />
                </div>
              </div>

              {/* Foreground content layer */}
              <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-between px-6 py-5">
                {/* Overlay Top Pill Bar */}
                <div className="flex h-14 items-center justify-between rounded-full border border-white/12 bg-white/[0.04] px-5 backdrop-blur-md">
                  <Link
                    href="/"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-2.5 font-serif text-xl font-medium tracking-tight text-white"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>GSIhetu</span>
                  </Link>

                  <DialogClose
                    render={
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-9 cursor-pointer gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 text-[11px] font-medium uppercase tracking-[0.18em] text-white/85 transition-all hover:border-white/35 hover:bg-white/15 hover:text-white"
                      />
                    }
                  >
                    <span>Close</span>
                    <X className="h-3.5 w-3.5" />
                  </DialogClose>
                </div>

                {/* Left-Aligned Navigation Column */}
                <nav className="my-auto max-w-md py-8">
                  <ul className="space-y-2.5 sm:space-y-3">
                    {primaryLinks.map((link) => {
                      const isActive = pathname === link.href;
                      return (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className={`group inline-flex items-center gap-3 rounded-full px-4 py-1.5 font-serif text-4xl leading-tight tracking-tight transition-all duration-200 sm:text-5xl ${
                              isActive
                                ? "bg-white/10 italic text-emerald-200"
                                : "text-white/70 hover:translate-x-1.5 hover:bg-white/[0.06] hover:text-white"
                            }`}
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight className="h-5 w-5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  {/* 
                  <div className="mt-8 flex flex-wrap gap-2 border-t border-white/12 pt-6">
                    {utilityLinks.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-white/75 transition-all duration-200 hover:border-emerald-300/50 hover:bg-white/10 hover:text-white"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    ))}
                  </div> */}
                </nav>

                {/* Overlay Footer Pill */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.04] px-5 py-3.5 text-xs text-white/60 backdrop-blur-md">
                  <span>
                    Dr. Godswill Sunday Ihetu ·{" "}
                    <Link
                      href="/admin"
                      prefetch={false}
                      rel="nofollow"
                      onClick={() => setOpen(false)}
                      className="text-emerald-200/90 underline decoration-emerald-300/40 underline-offset-4 transition-colors hover:text-white"
                    >
                      Official Archive
                    </Link>
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
                    Lagos, Nigeria
                  </span>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
