import type { ReactNode } from "react";

import type { Metric, Tone } from "@/lib/mock-data";

export const toneClasses: Record<Tone, string> = {
  cyan: "border-lime-300/35 bg-[rgba(0,255,0,0.08)] text-lime-100",
  lime: "border-lime-200/45 bg-[rgba(0,255,0,0.12)] text-lime-50",
  magenta: "border-lime-400/30 bg-[rgba(0,255,0,0.06)] text-lime-100",
  amber: "border-lime-500/25 bg-[rgba(0,255,0,0.04)] text-lime-200",
};

export function Panel({
  kicker,
  title,
  hint,
  children,
}: Readonly<{
  kicker: string;
  title: string;
  hint: string;
  children: ReactNode;
}>) {
  return (
    <section className="panel panel-accent crt-frame rounded-[32px] p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.45em] text-lime-400/75">
            {kicker}
          </p>
          <h2 className="glow-text mt-2 text-2xl font-semibold tracking-[0.16em] text-lime-50 sm:text-3xl">
            {title}
          </h2>
        </div>
        <p className="max-w-md text-sm leading-6 text-lime-200/70">{hint}</p>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function SectionTitle({
  kicker,
  title,
  hint,
}: Readonly<{
  kicker: string;
  title: string;
  hint: string;
}>) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.45em] text-lime-400/75">
        {kicker}
      </p>
      <h3 className="glow-text mt-2 text-2xl font-semibold tracking-[0.16em] text-lime-50">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-6 text-lime-200/70">{hint}</p>
    </div>
  );
}

export function Pill({
  tone,
  children,
}: Readonly<{
  tone: Tone;
  children: ReactNode;
}>) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.35em] shadow-[0_0_10px_rgba(0,255,0,0.12)] ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}

export function Avatar({
  label,
  tone,
}: Readonly<{
  label: string;
  tone: Tone;
}>) {
  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-[10px] font-semibold uppercase tracking-[0.3em] shadow-[0_0_10px_rgba(0,255,0,0.08)] ${toneClasses[tone]}`}
    >
      {label.slice(0, 2)}
    </div>
  );
}

export function MetricCard({ metric }: Readonly<{ metric: Metric }>) {
  return (
    <div className={`rounded-3xl border px-4 py-3 ${toneClasses[metric.tone]}`}>
      <p className="text-[10px] uppercase tracking-[0.35em] opacity-70">
        {metric.label}
      </p>
      <p className="glow-text mt-2 text-xl font-semibold tracking-[0.12em] text-lime-50">
        {metric.value}
      </p>
      <p className="mt-2 text-xs leading-5 text-lime-100/70">{metric.detail}</p>
    </div>
  );
}

export function InfoCard({
  title,
  value,
  detail,
  tone,
}: Readonly<{
  title: string;
  value: string;
  detail: string;
  tone: Tone;
}>) {
  return (
    <div className={`rounded-[26px] border px-4 py-4 ${toneClasses[tone]}`}>
      <p className="text-[11px] uppercase tracking-[0.35em] opacity-70">
        {title}
      </p>
      <p className="glow-text mt-3 text-2xl font-semibold tracking-[0.08em] text-lime-50">
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-lime-100/70">{detail}</p>
    </div>
  );
}

export function InlineRow({
  label,
  value,
  tone,
}: Readonly<{
  label: string;
  value: string;
  tone: Tone;
}>) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-lime-300/15 bg-[rgba(0,17,0,0.72)] px-4 py-3 shadow-[0_0_18px_rgba(0,255,0,0.05)]">
      <p className="text-xs uppercase tracking-[0.35em] text-lime-400/70">
        {label}
      </p>
      <Pill tone={tone}>{value}</Pill>
    </div>
  );
}

export function ProgressMeter({
  label,
  value,
  max,
  tone,
}: Readonly<{
  label: string;
  value: number;
  max: number;
  tone: Tone;
}>) {
  const baseValue = Math.min(value, max);
  const bonus = Math.max(0, value - max);
  const percent = Math.min(100, Math.max(0, (value / max) * 100));
  const fill =
    tone === "cyan"
      ? "bg-lime-300"
      : tone === "lime"
        ? "bg-lime-200"
        : tone === "magenta"
          ? "bg-lime-400"
          : "bg-lime-500";

  return (
    <div className="rounded-3xl border border-lime-300/15 bg-[rgba(0,17,0,0.72)] p-4 shadow-[0_0_18px_rgba(0,255,0,0.05)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-[0.35em] text-lime-400/70">
          {label}
        </p>
        <p className="glow-text text-lg font-semibold text-lime-50">
          {baseValue} {bonus > 0 ? <span className="text-lime-400/80">[+{bonus}]</span> : null}
          <span className="text-sm text-lime-400/60 ml-1">/{max}</span>
        </p>
      </div>
      <div className="mt-4 h-2 rounded-full bg-[rgba(0,255,0,0.12)]">
        <div
          className={`h-2 rounded-full shadow-[0_0_10px_rgba(0,255,0,0.55)] ${fill}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
