"use client";

import { useMemo, useState } from "react";
import type { ScenarioDefaults, Signal } from "@/types/analysis";

interface ScenarioSimulatorProps {
  targetName: string;
  signal: Signal;
  scenario: ScenarioDefaults;
}

export default function ScenarioSimulator({
  targetName,
  signal,
  scenario,
}: ScenarioSimulatorProps) {
  const [capital, setCapital] = useState(10000);
  const [allocationPct, setAllocationPct] = useState(
    signal === "BUY" ? 30 : signal === "HOLD" ? 15 : 5
  );
  const [splits, setSplits] = useState(3);
  const [stopLossPct, setStopLossPct] = useState(scenario.suggestedStopLossPct);
  const [takeProfitPct, setTakeProfitPct] = useState(
    scenario.suggestedTakeProfitPct
  );
  const [entryPrice, setEntryPrice] = useState(scenario.referencePrice);

  const computed = useMemo(() => {
    const deploy = capital * (allocationPct / 100);
    const perSplit = splits > 0 ? deploy / splits : deploy;
    const shares = entryPrice > 0 ? deploy / entryPrice : 0;
    const stopPrice = entryPrice * (1 - stopLossPct / 100);
    const takePrice = entryPrice * (1 + takeProfitPct / 100);
    const stopLossAmt = deploy * (stopLossPct / 100);
    const takeProfitAmt = deploy * (takeProfitPct / 100);
    const stressCases = [
      { label: "고점 -8%", movePct: -8 },
      { label: "횡보 0%", movePct: 0 },
      { label: "반등 +10%", movePct: 10 },
      { label: `손절 -${stopLossPct}%`, movePct: -stopLossPct },
      { label: `익절 +${takeProfitPct}%`, movePct: takeProfitPct },
    ].map((c) => ({
      ...c,
      pnl: deploy * (c.movePct / 100),
      endValue: deploy * (1 + c.movePct / 100),
    }));

    return {
      deploy,
      perSplit,
      shares,
      stopPrice,
      takePrice,
      stopLossAmt,
      takeProfitAmt,
      stressCases,
    };
  }, [
    capital,
    allocationPct,
    splits,
    entryPrice,
    stopLossPct,
    takeProfitPct,
  ]);

  const money = (n: number) =>
    scenario.currency === "KRW"
      ? `₩${Math.round(n).toLocaleString("ko-KR")}`
      : `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

  const priceFmt = (n: number) =>
    scenario.currency === "KRW"
      ? `₩${Math.round(n).toLocaleString("ko-KR")}`
      : `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="mb-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          비중 / 시나리오 시뮬
        </p>
        <p className="mt-0.5 text-sm text-zinc-300">
          {targetName} · 기준가 {priceFmt(scenario.referencePrice)}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="가용 자본">
          <input
            type="number"
            min={0}
            value={capital}
            onChange={(e) => setCapital(Number(e.target.value) || 0)}
            className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-sm tabular-nums text-zinc-100 focus:border-emerald-500/50 focus:outline-none"
          />
        </Field>
        <Field label={`비중 ${allocationPct}%`}>
          <input
            type="range"
            min={0}
            max={100}
            value={allocationPct}
            onChange={(e) => setAllocationPct(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </Field>
        <Field label="분할 횟수">
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSplits(n)}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium transition ${
                  splits === n
                    ? "bg-emerald-500 text-zinc-950"
                    : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {n}회
              </button>
            ))}
          </div>
        </Field>
        <Field label="진입가">
          <input
            type="number"
            min={0}
            step="0.01"
            value={entryPrice}
            onChange={(e) => setEntryPrice(Number(e.target.value) || 0)}
            className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-sm tabular-nums text-zinc-100 focus:border-emerald-500/50 focus:outline-none"
          />
        </Field>
        <Field label={`손절 ${stopLossPct}%`}>
          <input
            type="range"
            min={1}
            max={20}
            value={stopLossPct}
            onChange={(e) => setStopLossPct(Number(e.target.value))}
            className="w-full accent-red-500"
          />
        </Field>
        <Field label={`익절 ${takeProfitPct}%`}>
          <input
            type="range"
            min={1}
            max={30}
            value={takeProfitPct}
            onChange={(e) => setTakeProfitPct(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </Field>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-4">
        <Stat label="투입 금액" value={money(computed.deploy)} />
        <Stat
          label={`분할 ${splits}회당`}
          value={money(computed.perSplit)}
        />
        <Stat
          label="손절가"
          value={priceFmt(computed.stopPrice)}
          sub={`- ${money(computed.stopLossAmt)}`}
          tone="red"
        />
        <Stat
          label="익절가"
          value={priceFmt(computed.takePrice)}
          sub={`+ ${money(computed.takeProfitAmt)}`}
          tone="green"
        />
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-zinc-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-950/80 text-zinc-500">
            <tr>
              <th className="px-3 py-2 font-medium">시나리오</th>
              <th className="px-3 py-2 font-medium">변동</th>
              <th className="px-3 py-2 font-medium">손익</th>
              <th className="px-3 py-2 font-medium">종료 가치</th>
            </tr>
          </thead>
          <tbody>
            {computed.stressCases.map((row) => (
              <tr key={row.label} className="border-t border-zinc-800/80">
                <td className="px-3 py-2 text-zinc-300">{row.label}</td>
                <td className="px-3 py-2 tabular-nums text-zinc-400">
                  {row.movePct > 0 ? "+" : ""}
                  {row.movePct}%
                </td>
                <td
                  className={`px-3 py-2 tabular-nums font-medium ${
                    row.pnl > 0
                      ? "text-emerald-400"
                      : row.pnl < 0
                        ? "text-red-400"
                        : "text-zinc-400"
                  }`}
                >
                  {row.pnl > 0 ? "+" : ""}
                  {money(row.pnl)}
                </td>
                <td className="px-3 py-2 tabular-nums text-zinc-300">
                  {money(row.endValue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-zinc-600">
        시그널 {signal} 기준으로 기본 비중을 제안했다. 시뮬레이션은 수수료·슬리피지를
        무시하며, 투자 조언이 아닌 리스크 가시화용이다.
      </p>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-zinc-500">{label}</span>
      {children}
    </label>
  );
}

function Stat({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "green" | "red";
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wider text-zinc-500">{label}</p>
      <p
        className={`mt-0.5 text-sm font-semibold tabular-nums ${
          tone === "green"
            ? "text-emerald-400"
            : tone === "red"
              ? "text-red-400"
              : "text-zinc-100"
        }`}
      >
        {value}
      </p>
      {sub && <p className="text-[10px] text-zinc-500">{sub}</p>}
    </div>
  );
}
