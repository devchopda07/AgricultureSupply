import { ReactNode } from "react";

type StatCardProps = {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  icon: ReactNode;
};

export default function StatCard({ title, value, subtitle, trend, icon }: StatCardProps) {
  return (
    <div className="overflow-hidden rounded-4xl border border-slate-200 bg-white p-6 shadow-xl transition duration-200 hover:-translate-y-0.5 hover:shadow-2xl">
      <div className="h-1 w-14 rounded-full bg-emerald-600" />
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-100">
          {icon}
        </div>
        {trend ? (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600">
            {trend}
          </span>
        ) : null}
      </div>

      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">{title}</p>
      <p className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">{value}</p>
      {subtitle ? <p className="mt-3 text-sm leading-6 text-slate-600">{subtitle}</p> : null}
    </div>
  );
}
