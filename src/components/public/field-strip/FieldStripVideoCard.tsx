import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export interface FieldStripVideo {
  id: string;
  title: string;
  outlet: string;
  date: string;
  duration?: string | null;
  href: string;
  thumbnailSrc: string;
}

export function FieldStripVideoCard({ video }: { video: FieldStripVideo }) {
  const isExternal = video.href.startsWith("http");

  return (
    <Link
      href={video.href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="group block focus:outline-none"
    >
      <Card className="relative overflow-hidden rounded-[2rem] border-emerald-300/20 bg-gradient-to-b from-[#152920] to-[#090d0b] p-0 text-white shadow-[0_20px_50px_-24px_rgba(9,13,11,0.65)] transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:border-emerald-300/60 group-hover:shadow-[0_26px_56px_-18px_rgba(9,13,11,0.75)]">
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <Image
            src={video.thumbnailSrc}
            alt={video.title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover object-top opacity-80 grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090d0b] via-black/35 to-black/25" />

          <div className="relative z-10 flex items-center justify-between gap-2 p-4">
            <Badge className="rounded-full border border-emerald-300/30 bg-black/65 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-emerald-200 backdrop-blur-sm hover:bg-black/80">
              {video.outlet}
            </Badge>
            {video.duration && (
              <span className="rounded-full border border-white/15 bg-black/70 px-3 py-0.5 font-mono text-[10px] text-white/90 backdrop-blur-sm">
                {video.duration}
              </span>
            )}
          </div>

          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-300/45 bg-black/65 text-white shadow-lg backdrop-blur-md transition-all duration-300 ease-out group-hover:scale-110 group-hover:border-emerald-300 group-hover:bg-emerald-400 group-hover:text-[#091812]">
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4 p-5 sm:p-6">
          <div className="min-w-0 space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-200/70">
              {video.date}
            </p>
            <h3 className="font-serif text-xl leading-snug text-white transition-colors duration-200 group-hover:text-emerald-200">
              {video.title}
            </h3>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-emerald-300/60 group-hover:bg-emerald-400 group-hover:text-[#091812]">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </Card>
    </Link>
  );
}
