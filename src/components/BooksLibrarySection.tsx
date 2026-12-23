import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export interface BookItem {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  coverSrc: string;
  href: string;
}

const defaultBooks: BookItem[] = [
  {
    id: "quest-for-green",
    title: "Quest for Green",
    subtitle: "Energy transition, stewardship, and verifiable policy.",
    year: "2026",
    coverSrc: "/assets/image1.jpg",
    href: "/books#quest-for-green",
  },
  {
    id: "archive-monograph",
    title: "Notes on Institutional Scale",
    subtitle: "Selected briefings and technical correspondence.",
    year: "Archive",
    coverSrc: "/assets/image2.jpg",
    href: "/books",
  },
  {
    id: "field-dispatches",
    title: "Systems in Transition",
    subtitle: "Essays on infrastructure, governance, and reform.",
    year: "Index",
    coverSrc: "/assets/image3.jpg",
    href: "/books",
  },
];

export default function BookLibrarySection({
  heading = "Library",
  eyebrow = "Publications & Monographs",
  books = defaultBooks,
}: {
  heading?: string;
  eyebrow?: string;
  books?: BookItem[];
}) {
  return (
    <section className="border-t border-rule py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">
            {eyebrow}
          </p>
          <h2 className="mt-1 font-serif text-3xl text-ink md:text-4xl">
            {heading}
          </h2>
        </div>

        <Button
          variant="outline"
          className="rounded-none border-ink p-0 text-xs font-medium uppercase tracking-[0.14em] text-ink hover:border-accent hover:bg-accent hover:text-paper"
        >
          <Link href="/books" className="flex h-full items-center px-4">
            Visit book library
            <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      {/* 3D Perspective Shelf */}
      <div className="relative border border-rule bg-paper-subtle/50 px-6 pt-10 pb-8 md:px-10">
        <div className="grid gap-10 perspective-[1400px] sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <Link
              key={book.id}
              href={book.href}
              className="group flex flex-col items-center text-center focus:outline-none"
            >
              <div className="relative aspect-3/4 w-full max-w-57.5 transition-transform duration-500 ease-out transform-3d transform-[rotateY(-14deg)_rotateX(3deg)] group-hover:-translate-y-2 group-hover:transform-[rotateY(-4deg)_rotateX(1deg)] group-focus-visible:transform-[rotateY(-4deg)_rotateX(1deg)]">
                {/* Page-edge thickness on the right */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1 -right-2.5 bottom-1 w-2.5 border-y border-r border-rule bg-[#ece8de] shadow-inner"
                />

                {/* Spine highlight on the left */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-20 w-3 bg-linear-to-r from-black/45 via-white/15 to-transparent"
                />

                <Card className="relative h-full w-full overflow-hidden rounded-none border-rule bg-ink p-0 shadow-[14px_18px_30px_rgba(26,26,24,0.18)]">
                  <Image
                    src={book.coverSrc}
                    alt={book.title}
                    fill
                    sizes="(max-width: 768px) 70vw, 240px"
                    className="object-cover opacity-85 transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/20" />
                  <div className="relative z-10 flex h-full flex-col justify-between p-5 text-left text-white">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-white/70">
                      {book.year}
                    </span>
                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl leading-tight">
                        {book.title}
                      </h3>
                      <p className="line-clamp-2 text-xs text-white/75">
                        {book.subtitle}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Shelf ledge shadow */}
              <div
                aria-hidden="true"
                className="mt-4 h-2 w-full max-w-60 bg-linear-to-b from-ink/15 to-transparent blur-[1px]"
              />
            </Link>
          ))}
        </div>

        {/* Physical shelf rail */}
        <div
          aria-hidden="true"
          className="mt-2 h-3 w-full border-t border-rule bg-paper shadow-[0_6px_14px_rgba(26,26,24,0.06)]"
        />
      </div>
    </section>
  );
}
