"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import type { Metrics } from "@/types/analysis";

interface MomentumRadarProps {
  metrics: Metrics;
}

const AXIS_LABELS: { key: keyof Metrics; label: string }[] = [
  { key: "financialImpact", label: "재무영향" },
  { key: "macroRisk", label: "매크로리스크" },
  { key: "growthPotential", label: "성장잠재력" },
  { key: "trendStrength", label: "추세강도" },
  { key: "marketPsychology", label: "시장심리" },
];

export default function MomentumRadar({ metrics }: MomentumRadarProps) {
  const data = AXIS_LABELS.map(({ key, label }) => ({
    axis: label,
    value: metrics[key],
    fullMark: 5,
  }));

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        모멘텀 레이더
      </p>
      <p className="mb-2 text-[10px] text-zinc-600">각 축 1~5점 스케일</p>

      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
            <defs>
              <linearGradient id="radarFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#059669" stopOpacity={0.12} />
              </linearGradient>
              <linearGradient id="radarStroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6ee7b7" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            <PolarGrid stroke="#3f3f46" strokeDasharray="3 3" />
            <PolarAngleAxis
              dataKey="axis"
              tick={{ fill: "#a1a1aa", fontSize: 11 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 5]}
              tick={{ fill: "#52525b", fontSize: 9 }}
              axisLine={false}
            />
            <Radar
              name="Metrics"
              dataKey="value"
              stroke="url(#radarStroke)"
              fill="url(#radarFill)"
              strokeWidth={2}
              animationDuration={1300}
              animationEasing="ease-out"
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
