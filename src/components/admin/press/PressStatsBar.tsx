"use client";

interface PressStatsBarProps {
  total: number;
  articles: number;
  videos: number;
  broken: number;
}

export function PressStatsBar({
  total,
  articles,
  videos,
  broken,
}: PressStatsBarProps) {
  const cards = [
    { label: "Total Records", value: total, alert: false },
    { label: "Articles", value: articles, alert: false },
    { label: "Videos", value: videos, alert: false },
    { label: "Broken Links", value: broken, alert: broken > 0 },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-rule/80 bg-paper px-4 py-3.5"
        >
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
            {card.label}
          </p>
          <p
            className={`mt-1 font-serif text-2xl ${
              card.alert ? "text-red-700" : "text-ink"
            }`}
          >
            {card.value}
          </p>
        </div>
      ))}
    </section>
  );
}
