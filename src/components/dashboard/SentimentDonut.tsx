"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { Sentiment } from "@/types/analysis";

interface SentimentDonutProps {
  sentiment: Sentiment;
}

const COLORS = {
  positive: "#22c55e",
  neutral: "#71717a",
  negative: "#ef4444",
};

const LABELS: Record<string, string> = {
  positive: "긍정",
  neutral: "중립",
  negative: "부정",
};

export default function SentimentDonut({ sentiment }: SentimentDonutProps) {
  const data = [
    { name: "positive", value: sentiment.positive, color: COLORS.positive },
    { name: "neutral", value: sentiment.neutral, color: COLORS.neutral },
    { name: "negative", value: sentiment.negative, color: COLORS.negative },
  ];

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        감성 분포
      </p>

      <div className="relative mx-auto h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={48}
              outerRadius={72}
              paddingAngle={3}
              dataKey="value"
              animationDuration={1100}
              animationEasing="ease-out"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const item = payload[0];
                const key = String(item.name);
                return (
                  <div className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 shadow-lg">
                    <span className="font-medium">{LABELS[key] ?? key}</span>
                    <span className="ml-2 tabular-nums text-zinc-400">
                      {item.value}%
                    </span>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-semibold text-emerald-400 tabular-nums">
            {sentiment.positive}%
          </span>
          <span className="text-[10px] text-zinc-500">Positive</span>
        </div>
      </div>

      <div className="mt-1 flex justify-center gap-4 text-[11px]">
        <Legend color={COLORS.positive} label={`긍정 ${sentiment.positive}%`} />
        <Legend color={COLORS.neutral} label={`중립 ${sentiment.neutral}%`} />
        <Legend color={COLORS.negative} label={`부정 ${sentiment.negative}%`} />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-zinc-400">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}
