"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Signal, SignalPoint } from "@/types/analysis";
import { signalColor } from "@/lib/utils";

interface SignalTimelineProps {
  points: SignalPoint[];
  targetName: string;
}

function formatLabel(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  // Match HistorySidebar: fixed KST calendar day (UTC+9)
  const kst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
  return `${kst.getUTCMonth() + 1}/${kst.getUTCDate()}`;
}

export default function SignalTimeline({
  points,
  targetName,
}: SignalTimelineProps) {
  const sorted = [...points].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const chartData = sorted.map((p) => ({
    ...p,
    label: formatLabel(p.createdAt),
    fill: signalColor(p.signal),
  }));

  const latest = sorted[sorted.length - 1];
  const prev = sorted[sorted.length - 2];
  const delta =
    latest && prev ? latest.momentumScore - prev.momentumScore : null;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            시그널 변화 타임라인
          </p>
          <p className="mt-0.5 text-sm text-zinc-300">{targetName}</p>
        </div>
        {delta !== null && (
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">
              직전 대비
            </p>
            <p
              className={`text-sm font-semibold tabular-nums ${
                delta > 0
                  ? "text-emerald-400"
                  : delta < 0
                    ? "text-red-400"
                    : "text-zinc-400"
              }`}
            >
              {delta > 0 ? "+" : ""}
              {delta}pt
            </p>
          </div>
        )}
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#34d399" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#71717a", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: "#52525b", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={32}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as SignalPoint & { label: string };
                return (
                  <div className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs shadow-lg">
                    <p className="font-medium text-zinc-200">{p.label}</p>
                    <p className="mt-1 flex items-center gap-2">
                      <Badge signal={p.signal} />
                      <span className="tabular-nums text-zinc-300">
                        {p.momentumScore}점
                      </span>
                    </p>
                    {p.note && (
                      <p className="mt-1 text-zinc-500">{p.note}</p>
                    )}
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="momentumScore"
              stroke="#34d399"
              strokeWidth={2}
              fill="url(#scoreFill)"
              animationDuration={1100}
              animationEasing="ease-out"
              dot={{ r: 4, strokeWidth: 2, stroke: "#09090b", fill: "#34d399" }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <ol className="mt-3 flex flex-wrap gap-2">
        {sorted.map((p, i) => {
          const changed =
            i > 0 && sorted[i - 1].signal !== p.signal
              ? `${sorted[i - 1].signal}→${p.signal}`
              : null;
          return (
            <li
              key={p.id}
              className="rounded-lg border border-zinc-800 bg-zinc-950/70 px-2.5 py-1.5"
            >
              <div className="flex items-center gap-2">
                <Badge signal={p.signal} />
                <span className="text-[11px] tabular-nums text-zinc-400">
                  {p.momentumScore}
                </span>
                {changed && (
                  <span className="text-[10px] font-medium text-amber-400">
                    {changed}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[10px] text-zinc-600">
                {formatLabel(p.createdAt)}
                {p.note ? ` · ${p.note}` : ""}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Badge({ signal }: { signal: Signal }) {
  return (
    <span
      className="rounded px-1.5 py-0.5 text-[10px] font-bold text-zinc-950"
      style={{ backgroundColor: signalColor(signal) }}
    >
      {signal}
    </span>
  );
}
