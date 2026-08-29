"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { PortfolioItem } from "@/types/portfolio";
import { colorForIndex } from "@/lib/portfolioUtils";

interface AllocationDonutProps {
  title: string;
  slices: PortfolioItem[];
  accentLabel?: string;
}

export default function AllocationDonut({
  title,
  slices,
  accentLabel,
}: AllocationDonutProps) {
  const data = slices
    .filter((s) => s.allocation > 0)
    .map((s, index) => ({
      ...s,
      fill: colorForIndex(index),
    }));

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          {title}
        </p>
        {accentLabel && (
          <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
            {accentLabel}
          </span>
        )}
      </div>

      <div className="mx-auto h-52 w-full max-w-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="allocation"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={2}
              stroke="transparent"
              animationDuration={900}
              animationEasing="ease-out"
            >
              {data.map((entry) => (
                <Cell key={`${entry.ticker}-${entry.name}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const item = payload[0].payload as PortfolioItem & {
                  fill: string;
                };
                return (
                  <div className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 shadow-lg">
                    <span className="font-medium">{item.name}</span>
                    <span className="ml-2 tabular-nums text-zinc-400">
                      {item.allocation}%
                    </span>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-1 space-y-1.5">
        {data.map((item) => (
          <li
            key={`${item.ticker}-${item.name}`}
            className="flex items-center justify-between text-xs text-zinc-400"
          >
            <span className="inline-flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: item.fill }}
              />
              {item.name}
              <span className="text-zinc-600">{item.ticker}</span>
            </span>
            <span className="tabular-nums text-zinc-300">{item.allocation}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
