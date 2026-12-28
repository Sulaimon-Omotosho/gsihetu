"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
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
    <header className="sticky top-0 z-40 w-full border-b border-rule bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="font-serif text-xl font-medium tracking-tight text-ink transition-colors hover:text-gray-400"
        >
          GSIhetu
        </Link>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 px-2 text-xs font-medium uppercase tracking-[0.18em] text-ink hover:bg-transparent hover:text-gray-400 cursor-pointer"
              />
            }
          >
            <span>Menu</span>
            <Menu className="h-4 w-4" />
          </DialogTrigger>

          {/* Full-screen black split overlay */}
          <DialogContent
            showCloseButton={false}
            className="inset-0 top-0 left-0 h-dvh w-screen max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-none border-0 bg-black p-0 text-white shadow-none duration-300 data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 sm:max-w-none"
          >
            {/* Visually hidden accessible title required by Radix Dialog */}
            <DialogTitle className="sr-only">Site navigation</DialogTitle>

            {/* Right-side image with left-to-right black fadeout */}
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-full md:block md:w-[62%]">
              <Image
                src="/assets/image5.jpg"
                alt="Dr. Godswill Sunday Ihetu"
                fill
                sizes="62vw"
                className="object-cover object-top opacity-80 grayscale"
              />
              {/* Seamless fade from solid black on the left into the photo */}
              <div className="absolute inset-0 bg-linear-to-r from-black via-black/60 to-transparent" />
              {/* Subtle top/bottom vignette for crisp header and footer contrast */}
              <div className="absolute inset-0 bg-linear-to-b from-black/50 via-transparent to-black/60" />
            </div>

            {/* Foreground content layer */}
            <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-between px-6 py-5">
              {/* Overlay Top Bar */}
              <div className="flex h-6 items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="font-serif text-xl font-medium tracking-tight text-white"
                >
                  GSIhetu
                </Link>

                <DialogClose
                  render={
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-2 px-2 text-xs font-medium uppercase tracking-[0.18em] text-white/80 hover:bg-transparent hover:text-white cursor-pointer"
                    />
                  }
                >
                  <span>Close</span>
                  <X className="h-4 w-4" />
                </DialogClose>
              </div>

              {/* Left-Aligned Navigation Column */}
              <nav className="my-auto max-w-md py-10">
                <ul className="space-y-3 sm:space-y-4">
                  {primaryLinks.map((link) => {
                    const isActive = pathname === link.href;
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setOpen(false)}
                          className={`inline-block font-serif text-4xl leading-tight tracking-tight transition-all duration-200 sm:text-5xl ${
                            isActive
                              ? "italic text-white"
                              : "text-white/65 hover:translate-x-1.5 hover:text-white"
                          }`}
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-6 text-xs uppercase tracking-[0.16em] text-white/60">
                  {utilityLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </nav>

              {/* Overlay Footer */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4 text-xs text-white/50">
                <span>
                  Dr. Godswill Sunday Ihetu ·{" "}
                  <Link
                    href="/admin"
                    prefetch={false}
                    rel="nofollow"
                    className="relative inline-block transition-colors duration-300 ease-out hover:text-white after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:origin-center after:scale-x-0 after:bg-white/70 after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100"
                  >
                    Official Archive
                  </Link>
                </span>
                <span>Lagos, Nigeria</span>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
