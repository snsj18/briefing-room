"use client";

import { ThumbsUp, ThumbsDown } from "lucide-react";

interface ProsConsCardProps {
  pros: string[];
  cons: string[];
}

export default function ProsConsCard({ pros, cons }: ProsConsCardProps) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        Pros & Cons
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <List
          title="호재"
          icon={<ThumbsUp className="h-3.5 w-3.5 text-emerald-400" />}
          items={pros}
          accent="emerald"
        />
        <List
          title="악재"
          icon={<ThumbsDown className="h-3.5 w-3.5 text-red-400" />}
          items={cons}
          accent="red"
        />
      </div>
    </div>
  );
}

function List({
  title,
  icon,
  items,
  accent,
}: {
  title: string;
  icon: React.ReactNode;
  items: string[];
  accent: "emerald" | "red";
}) {
  const border =
    accent === "emerald" ? "border-emerald-500/20" : "border-red-500/20";
  const bullet =
    accent === "emerald" ? "bg-emerald-400" : "bg-red-400";

  return (
    <div className={`rounded-lg border ${border} bg-zinc-950/60 p-3`}>
      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
        {icon}
        {title}
      </div>
      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item}
            className="flex gap-2 text-xs leading-relaxed text-zinc-400"
          >
            <span
              className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${bullet}`}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
