"use client";

import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  PolarAngleAxis,
} from "recharts";
import type { Signal } from "@/types/analysis";
import { scoreToSignalColor, signalColor } from "@/lib/utils";

interface SignalCardProps {
  signal: Signal;
  momentumScore: number;
  summary: string;
  targetName: string;
}

export default function SignalCard({
  signal,
  momentumScore,
  summary,
  targetName,
}: SignalCardProps) {
  const color = scoreToSignalColor(momentumScore);
  const data = [{ name: "score", value: momentumScore, fill: color }];

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            종합 시그널
          </p>
          <h3 className="mt-0.5 text-sm font-medium text-zinc-300">
            {targetName}
          </h3>
        </div>
        <span
          className="rounded-md px-2.5 py-1 text-xs font-bold tracking-wide text-zinc-950"
          style={{ backgroundColor: signalColor(signal) }}
        >
          {signal}
        </span>
      </div>

      <div className="relative mx-auto h-40 w-full max-w-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="70%"
            innerRadius="70%"
            outerRadius="100%"
            startAngle={180}
            endAngle={0}
            data={data}
            barSize={14}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, 100]}
              angleAxisId={0}
              tick={false}
            />
            <RadialBar
              background={{ fill: "#27272a" }}
              dataKey="value"
              cornerRadius={8}
              animationDuration={1200}
              animationEasing="ease-out"
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-2">
          <span
            className="text-3xl font-bold tabular-nums tracking-tight"
            style={{ color }}
          >
            {momentumScore}
          </span>
          <span className="text-[11px] text-zinc-500">Momentum Score</span>
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-zinc-400">{summary}</p>
    </div>
  );
}
