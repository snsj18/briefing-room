"use client";

import { useMemo, useState } from "react";
import { Highlighter } from "lucide-react";
import type { EvidencePolarity, EvidenceSpan } from "@/types/analysis";

interface EvidenceHighlightProps {
  sourceText: string;
  evidence: EvidenceSpan[];
}

const POLARITY_STYLE: Record<
  EvidencePolarity,
  { chip: string; mark: string; label: string }
> = {
  pro: {
    chip: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    mark: "bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-500/40",
    label: "호재 근거",
  },
  con: {
    chip: "border-red-500/30 bg-red-500/10 text-red-300",
    mark: "bg-red-500/25 text-red-100 ring-1 ring-red-500/40",
    label: "악재 근거",
  },
  neutral: {
    chip: "border-zinc-600 bg-zinc-800/60 text-zinc-300",
    mark: "bg-zinc-600/40 text-zinc-100 ring-1 ring-zinc-500/40",
    label: "중립",
  },
};

type Segment =
  | { type: "text"; value: string }
  | { type: "mark"; value: string; evidence: EvidenceSpan };

function buildSegments(sourceText: string, evidence: EvidenceSpan[]): Segment[] {
  const matches: { start: number; end: number; evidence: EvidenceSpan }[] = [];

  for (const item of evidence) {
    const idx = sourceText.indexOf(item.quote);
    if (idx === -1) continue;
    matches.push({ start: idx, end: idx + item.quote.length, evidence: item });
  }

  matches.sort((a, b) => a.start - b.start);

  const filtered: typeof matches = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.start < cursor) continue;
    filtered.push(m);
    cursor = m.end;
  }

  if (!filtered.length) {
    return [{ type: "text", value: sourceText }];
  }

  const segments: Segment[] = [];
  let pos = 0;
  for (const m of filtered) {
    if (m.start > pos) {
      segments.push({ type: "text", value: sourceText.slice(pos, m.start) });
    }
    segments.push({
      type: "mark",
      value: sourceText.slice(m.start, m.end),
      evidence: m.evidence,
    });
    pos = m.end;
  }
  if (pos < sourceText.length) {
    segments.push({ type: "text", value: sourceText.slice(pos) });
  }
  return segments;
}

export default function EvidenceHighlight({
  sourceText,
  evidence,
}: EvidenceHighlightProps) {
  const [activeId, setActiveId] = useState<string | null>(
    evidence[0]?.id ?? null
  );
  const [filter, setFilter] = useState<EvidencePolarity | "all">("all");

  const visibleEvidence = useMemo(
    () =>
      filter === "all"
        ? evidence
        : evidence.filter((e) => e.polarity === filter),
    [evidence, filter]
  );

  const segments = useMemo(
    () => buildSegments(sourceText, visibleEvidence),
    [sourceText, visibleEvidence]
  );

  const active = evidence.find((e) => e.id === activeId) ?? null;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Highlighter className="h-3.5 w-3.5 text-amber-400" />
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            근거 하이라이트
          </p>
        </div>
        <div className="flex gap-1">
          {(
            [
              ["all", "전체"],
              ["pro", "호재"],
              ["con", "악재"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-md px-2 py-1 text-[11px] transition ${
                filter === key
                  ? "bg-zinc-700 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {visibleEvidence.map((item) => {
          const style = POLARITY_STYLE[item.polarity];
          const activeChip = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={`rounded-full border px-2.5 py-1 text-[11px] transition ${style.chip} ${
                activeChip ? "ring-1 ring-white/30" : "opacity-80 hover:opacity-100"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 text-sm leading-relaxed text-zinc-400 whitespace-pre-wrap">
        {segments.map((seg, i) => {
          if (seg.type === "text") {
            return <span key={`t-${i}`}>{seg.value}</span>;
          }
          const style = POLARITY_STYLE[seg.evidence.polarity];
          const isActive = activeId === seg.evidence.id;
          return (
            <mark
              key={`m-${seg.evidence.id}-${i}`}
              className={`cursor-pointer rounded px-0.5 ${style.mark} ${
                isActive ? "brightness-125" : ""
              }`}
              onClick={() => setActiveId(seg.evidence.id)}
            >
              {seg.value}
            </mark>
          );
        })}
      </div>

      {active && (
        <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/50 px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-zinc-500">
            {POLARITY_STYLE[active.polarity].label}
          </p>
          <p className="mt-1 text-xs font-medium text-zinc-200">{active.label}</p>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            “{active.quote}”
          </p>
        </div>
      )}
    </div>
  );
}
