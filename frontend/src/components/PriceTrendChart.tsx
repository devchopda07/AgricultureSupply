"use client";

import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Props = {
  data: { date: string; price: number }[];
  title: string;
};

const generateSampleData = () => {
  const now = new Date();
  return Array.from({ length: 12 }).map((_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
    const monthLabel = date.toLocaleString("default", { month: "short" });
    const price = Math.round(185 + Math.sin(index / 1.45) * 10 + index * 2.5 + Math.random() * 4);
    return { date: monthLabel, price };
  });
};

export default function PriceTrendChart({ data, title }: Props) {
  const chartData = useMemo(() => (data.length > 0 ? data : generateSampleData()), [data]);

  return (
    <section className="overflow-hidden rounded-4xl bg-white p-6 shadow-xl transition duration-200 hover:shadow-2xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">Monthly price trend over the last 12 months.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{data.length > 0 ? "Live data" : "Sample trend"}</span>
      </div>

      <div className="mt-6 h-105 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 20, right: 16, left: -8, bottom: 10 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#047857" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#047857" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#475569", fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: "#475569", fontSize: 12 }} />
            <Tooltip contentStyle={{ borderRadius: 16, borderColor: "#e2e8f0", boxShadow: "0 12px 30px rgba(15, 23, 42, 0.12)" }} />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#047857"
              strokeWidth={3}
              dot={{ r: 4, fill: "#047857", stroke: "#ffffff", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
              fill="url(#colorPrice)"
              animationDuration={1200}
              animationEasing="ease-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
