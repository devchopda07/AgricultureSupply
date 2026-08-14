"use client";

import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Filter,
  MapPin,
  PackagePlus,
  Route,
  Search,
  SlidersHorizontal,
  Sprout,
  Truck,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import CommoditySelector from "@/components/CommoditySelector";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatusBadge from "@/components/StatusBadge";
import { addCrop, fetchCrops } from "@/services/cropService";
import { fetchDashboardStats, fetchPriceTrendForCrop } from "@/services/dashboardService";
import { fetchFarmers } from "@/services/farmerService";
import { fetchTransactions } from "@/services/transactionService";

type TransactionRow = {
  transaction_id: number;
  crop_name?: string;
  buyer_name?: string;
  transaction_date: string;
  price: number;
  payment_status?: string;
};

type SortColumn = "transaction_date" | "price" | "crop_name" | "payment_status" | "buyer_name";
type StatusFilter = "all" | "active" | "expiring" | "delayed";

type Farmer = {
  farmer_id: number;
  name: string;
  farm_location?: string;
};

type BatchForm = {
  crop_name: string;
  crop_type: string;
  quantity: string;
  quality_grade: string;
  farmer_id: string;
};

type Shipment = {
  id: string;
  crop: string;
  origin: string;
  destination: string;
  current: string;
  status: "dispatched" | "in-transit" | "completed" | "delayed";
  progress: number;
  eta: string;
};

const initialBatchForm: BatchForm = {
  crop_name: "",
  crop_type: "",
  quantity: "",
  quality_grade: "",
  farmer_id: "",
};

const shipmentRoutes = [
  { origin: "Mumbai", destination: "Bangalore", current: "Pune" },
  { origin: "Delhi", destination: "Jaipur", current: "Gurugram" },
  { origin: "Chennai", destination: "Hyderabad", current: "Nellore" },
  { origin: "Kolkata", destination: "Patna", current: "Durgapur" },
  { origin: "Ahmedabad", destination: "Surat", current: "Vadodara" },
  { origin: "Lucknow", destination: "Kanpur", current: "Unnao" },
];

const referenceRows: TransactionRow[] = [
  { transaction_id: 314, crop_name: "Wheat", buyer_name: "A. Khan", transaction_date: "2024-12-01", price: 300000, payment_status: "active" },
  { transaction_id: 315, crop_name: "Corn", buyer_name: "B. Lee", transaction_date: "2023-12-01", price: 210000, payment_status: "expiring" },
  { transaction_id: 316, crop_name: "Rice", buyer_name: "A. Khan", transaction_date: "2023-12-01", price: 200000, payment_status: "active" },
  { transaction_id: 317, crop_name: "Soy", buyer_name: "B. Lee", transaction_date: "2024-12-01", price: 200000, payment_status: "active" },
  { transaction_id: 318, crop_name: "Soy", buyer_name: "B. Lee", transaction_date: "2024-12-01", price: 700, payment_status: "delayed" },
  { transaction_id: 319, crop_name: "Tomato", buyer_name: "C. Patel", transaction_date: "2024-12-01", price: 150000, payment_status: "active" },
  { transaction_id: 320, crop_name: "Potato", buyer_name: "D. Roy", transaction_date: "2024-12-01", price: 180000, payment_status: "active" },
  { transaction_id: 321, crop_name: "Barley", buyer_name: "E. Shah", transaction_date: "2024-11-24", price: 170000, payment_status: "active" },
  { transaction_id: 322, crop_name: "Millet", buyer_name: "F. Das", transaction_date: "2024-11-18", price: 120000, payment_status: "expiring" },
  { transaction_id: 323, crop_name: "Onion", buyer_name: "G. Mehta", transaction_date: "2024-11-10", price: 90000, payment_status: "active" },
  { transaction_id: 324, crop_name: "Chilli", buyer_name: "H. Rao", transaction_date: "2024-10-28", price: 110000, payment_status: "delayed" },
  { transaction_id: 325, crop_name: "Peas", buyer_name: "I. Nair", transaction_date: "2024-10-12", price: 130000, payment_status: "active" },
  { transaction_id: 326, crop_name: "Lentil", buyer_name: "J. Bose", transaction_date: "2024-09-30", price: 160000, payment_status: "active" },
  { transaction_id: 327, crop_name: "Cotton", buyer_name: "K. Singh", transaction_date: "2024-09-18", price: 240000, payment_status: "expiring" },
  { transaction_id: 328, crop_name: "Sugarcane", buyer_name: "L. Jain", transaction_date: "2024-09-05", price: 260000, payment_status: "active" },
  { transaction_id: 329, crop_name: "Groundnut", buyer_name: "M. Iyer", transaction_date: "2024-08-22", price: 190000, payment_status: "active" },
  { transaction_id: 330, crop_name: "Mustard", buyer_name: "N. Gill", transaction_date: "2024-08-12", price: 175000, payment_status: "delayed" },
  { transaction_id: 331, crop_name: "Maize", buyer_name: "O. Sen", transaction_date: "2024-07-29", price: 140000, payment_status: "active" },
  { transaction_id: 332, crop_name: "Tea", buyer_name: "P. Dutta", transaction_date: "2024-07-14", price: 280000, payment_status: "active" },
  { transaction_id: 333, crop_name: "Coffee", buyer_name: "Q. Menon", transaction_date: "2024-07-01", price: 310000, payment_status: "active" },
];

const monthlyRevenue = [
  { month: "Jan", revenue: 12400 },
  { month: "Feb", revenue: 18400 },
  { month: "Mar", revenue: 31800 },
  { month: "Apr", revenue: 36500 },
  { month: "May", revenue: 26800 },
  { month: "Jun", revenue: 22180 },
  { month: "Jul", revenue: 29200 },
  { month: "Aug", revenue: 39200 },
  { month: "Sep", revenue: 44800 },
  { month: "Oct", revenue: 50500 },
  { month: "Nov", revenue: 62100 },
  { month: "Dec", revenue: 72450 },
];

const miniHarvest = [
  { value: 18 },
  { value: 14 },
  { value: 17 },
  { value: 28 },
  { value: 24 },
  { value: 34 },
  { value: 26 },
  { value: 22 },
  { value: 31 },
  { value: 29 },
  { value: 42 },
  { value: 48 },
];

const miniShipments = [
  { value: 20 },
  { value: 19 },
  { value: 24 },
  { value: 15 },
  { value: 11 },
  { value: 20 },
  { value: 17 },
  { value: 21 },
  { value: 27 },
  { value: 26 },
  { value: 30 },
  { value: 35 },
];

const miniFarmers = [
  { value: 11 },
  { value: 19 },
  { value: 22 },
  { value: 13 },
  { value: 15 },
  { value: 25 },
  { value: 17 },
  { value: 12 },
  { value: 21 },
  { value: 25 },
  { value: 14 },
  { value: 26 },
];

const money = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

function StatTile({
  title,
  value,
  subtitle,
  trend,
  icon,
  color,
  data,
  onClick,
}: {
  title: string;
  value: string;
  subtitle: string;
  trend?: string;
  icon: ReactNode;
  color: "emerald" | "blue" | "amber" | "violet";
  data?: { value: number }[];
  onClick?: () => void;
}) {
  const palette = {
    emerald: { bg: "bg-emerald-100", text: "text-emerald-700", stroke: "#059669", badge: "bg-emerald-50 text-emerald-700" },
    blue: { bg: "bg-blue-100", text: "text-blue-700", stroke: "#2563eb", badge: "bg-blue-50 text-blue-700" },
    amber: { bg: "bg-amber-100", text: "text-amber-700", stroke: "#f59e0b", badge: "bg-amber-50 text-amber-700" },
    violet: { bg: "bg-violet-100", text: "text-violet-700", stroke: "#8b5cf6", badge: "bg-violet-50 text-violet-700" },
  }[color];

  return (
    <article
      onClick={onClick}
      className={`rounded-xl border border-slate-200 bg-white p-5 shadow-[0_14px_36px_rgba(15,23,42,0.08)] transition ${onClick ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(15,23,42,0.12)]" : ""}`}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(event) => {
        if (onClick && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onClick();
        }
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-xl ${palette.bg} ${palette.text}`}>{icon}</div>
        {trend ? <span className={`rounded-lg px-3 py-1 text-xs font-bold ${palette.badge}`}>{trend}</span> : null}
      </div>
      <h3 className="mt-4 text-sm font-bold text-slate-950">{title}</h3>
      <p className="mt-3 text-3xl font-black tracking-tight text-slate-950">{value}</p>
      <p className="mt-3 text-sm font-medium text-slate-500">{subtitle}</p>
      {data ? (
        <div className="mt-5 h-12">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <Line type="monotone" dataKey="value" stroke={palette.stroke} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="mt-8 h-3 rounded-full bg-slate-100">
          <div className="h-3 w-[84%] rounded-full bg-violet-500" />
        </div>
      )}
    </article>
  );
}

export default function Dashboard() {
  const [crops, setCrops] = useState<Array<{ crop_id: number; crop_name: string }>>([]);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [selectedCropId, setSelectedCropId] = useState<number | null>(null);
  const [priceData, setPriceData] = useState<{ date: string; price: number }[]>([]);
  const [stats, setStats] = useState<{
    totalFarmers: number;
    totalCrops: number;
    totalTransactions: number;
    avgPrice: number;
    highestPrice: number;
    lowestPrice: number;
    totalRevenue: number;
  } | null>(null);
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortColumn, setSortColumn] = useState<SortColumn>("transaction_date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [showBatchMenu, setShowBatchMenu] = useState(false);
  const [showAddBatch, setShowAddBatch] = useState(false);
  const [showLiveShipments, setShowLiveShipments] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<TransactionRow | null>(null);
  const [batchForm, setBatchForm] = useState<BatchForm>(initialBatchForm);
  const [formError, setFormError] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    async function loadCrops() {
      try {
        const [all, farmerList] = await Promise.all([fetchCrops(), fetchFarmers()]);
        setCrops(all);
        setFarmers(farmerList);

        if (all.length) {
          const seen = new Set<string>();
          const uniqueCrops = all.filter((crop) => {
            if (seen.has(crop.crop_name)) return false;
            seen.add(crop.crop_name);
            return true;
          });

          setSelectedCropId((current) => current ?? uniqueCrops[0]?.crop_id ?? all[0].crop_id);
        }
      } catch (err) {
        console.error("Crops load error:", err);
      }
    }

    loadCrops();
  }, []);

  useEffect(() => {
    async function loadPriceData() {
      if (!selectedCropId) {
        setPriceData([]);
        return;
      }

      try {
        setPriceData(await fetchPriceTrendForCrop(selectedCropId));
      } catch (err) {
        console.error("Price data load error:", err);
        setPriceData([]);
      }
    }

    loadPriceData();
  }, [selectedCropId]);

  useEffect(() => {
    async function loadAll() {
      setError(null);
      const [statsResult, transactionsResult] = await Promise.allSettled([fetchDashboardStats(), fetchTransactions()]);

      if (statsResult.status === "fulfilled") setStats(statsResult.value);
      if (transactionsResult.status === "fulfilled") {
        setTransactions(transactionsResult.value);
      } else {
        console.warn("Transactions unavailable:", transactionsResult.reason instanceof Error ? transactionsResult.reason.message : transactionsResult.reason);
      }

      setLoading(false);
    }

    loadAll();
  }, []);

  useEffect(() => {
    const handler = () => {
      fetchDashboardStats().then(setStats).catch(() => setStats(null));
      fetchTransactions().then(setTransactions).catch(() => setTransactions([]));
      if (selectedCropId) fetchPriceTrendForCrop(selectedCropId).then(setPriceData).catch(() => {});
    };

    window.addEventListener("dataUpdated", handler as EventListener);
    return () => window.removeEventListener("dataUpdated", handler as EventListener);
  }, [selectedCropId]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, sortColumn, sortDirection]);

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const handleBatchFormChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setBatchForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleAddBatch = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    setFormSubmitting(true);

    try {
      await addCrop({
        crop_name: batchForm.crop_name,
        crop_type: batchForm.crop_type,
        quantity: Number(batchForm.quantity || 0),
        quality_grade: batchForm.quality_grade,
        farmer_id: Number(batchForm.farmer_id) || undefined,
      });

      const all = await fetchCrops();
      setCrops(all);
      setBatchForm(initialBatchForm);
      setShowAddBatch(false);
      window.dispatchEvent(new Event("dataUpdated"));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to add batch");
    } finally {
      setFormSubmitting(false);
    }
  };

  const tableRows = transactions.length ? transactions : referenceRows;

  const filteredTransactions = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    const filtered = tableRows.filter((transaction) => {
      const status = normalizeStatus(transaction.payment_status);
      const statusMatch = statusFilter === "all" || status === statusFilter;
      if (!statusMatch) return false;
      if (!normalized) return true;
      return [transaction.crop_name, transaction.buyer_name, status, transaction.payment_status, String(transaction.transaction_id)]
        .filter(Boolean)
        .some((value) => value?.toLowerCase().includes(normalized));
    });

    return filtered.slice().sort((a, b) => {
      const getValue = (item: TransactionRow) => {
        if (sortColumn === "transaction_date") return new Date(item.transaction_date).getTime();
        if (sortColumn === "price") return Number(item.price) || 0;
        return String(item[sortColumn] ?? "").toLowerCase();
      };

      const left = getValue(a);
      const right = getValue(b);
      if (left < right) return sortDirection === "asc" ? -1 : 1;
      if (left > right) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [tableRows, searchQuery, sortColumn, sortDirection, statusFilter]);

  const pageSize = 7;
  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const displayTransactions = filteredTransactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const uniqueCropOptions = useMemo(() => {
    const seen = new Set<string>();
    return crops.filter((crop) => {
      if (seen.has(crop.crop_name)) return false;
      seen.add(crop.crop_name);
      return true;
    });
  }, [crops]);

  const selectedCropName = uniqueCropOptions.find((crop) => crop.crop_id === selectedCropId)?.crop_name || "Crop";
  const liveShipments = useMemo(() => buildLiveShipments(selectedCropName, tableRows), [selectedCropName, tableRows]);
  const featuredShipments = liveShipments.slice(0, 3);
  const revenueData = useMemo(() => {
    if (!priceData.length) return monthlyRevenue;
    return priceData.slice(-12).map((item) => {
      const parsed = new Date(item.date);
      const month = Number.isNaN(parsed.getTime()) ? item.date : parsed.toLocaleString("en-US", { month: "short" });
      return { month, revenue: Math.round(Number(item.price) || 0) };
    });
  }, [priceData]);

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-slate-950">Welcome back, Admin!</h2>
            <p className="mt-2 text-base font-medium text-slate-500">Here is what is happening in your supply chain today.</p>
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowBatchMenu((current) => !current)}
              className="inline-flex h-12 items-center justify-center gap-3 rounded-lg bg-emerald-600 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-700"
            >
              <PackagePlus className="h-5 w-5" />
              Add New Batch
              <ChevronDown className="h-4 w-4" />
            </button>
            {showBatchMenu ? (
              <div className="absolute right-0 top-14 z-20 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <button
                  type="button"
                  onClick={() => {
                    setShowBatchMenu(false);
                    setShowAddBatch(true);
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Create crop batch
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("delayed");
                    setShowBatchMenu(false);
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Review delayed batches
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {error ? <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">{error}</div> : null}

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <LoadingSkeleton lines={4} />
              </div>
            ))
          ) : (
            <>
              <StatTile
                title="Total Harvest"
                value={`${Math.max(48250, (stats?.totalTransactions || 0) * 18).toLocaleString()} Tons`}
                subtitle="15% this month"
                icon={<Sprout className="h-8 w-8" />}
                color="emerald"
                data={miniHarvest}
              />
              <StatTile
                title="Live Shipments"
                value="312"
                subtitle="12 Active  |  12 Delayed"
                trend="Delayed"
                icon={<Truck className="h-8 w-8" />}
                color="blue"
                data={miniShipments}
                onClick={() => setShowLiveShipments(true)}
              />
              <StatTile
                title="Registered Farmers"
                value={(stats?.totalFarmers || 1850).toLocaleString()}
                subtitle="5% new this month"
                icon={<Users className="h-8 w-8" />}
                color="amber"
                data={miniFarmers}
              />
              <StatTile
                title="Storage Capacity"
                value="84%"
                subtitle="210K Tons filled"
                trend="Stable"
                icon={<Warehouse className="h-8 w-8" />}
                color="violet"
              />
            </>
          )}
        </div>

        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_14px_36px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-950">Live Shipment Bar</h3>
              <p className="mt-1 text-sm font-medium text-slate-500">Tracking active routes for {selectedCropName} batches.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowLiveShipments(true)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
            >
              <Route className="h-4 w-4" />
              View Live Shipments
            </button>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-3">
            {featuredShipments.map((shipment) => (
              <ShipmentBar key={shipment.id} shipment={shipment} compact />
            ))}
          </div>
        </section>

        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.04fr_1fr]">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_14px_36px_rgba(15,23,42,0.08)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-950">Revenue Growth (Last 12 Months)</h3>
                <p className="mt-1 text-sm font-medium text-slate-500">Performance of revenue over the last 12 months.</p>
              </div>
              <CommoditySelector crops={uniqueCropOptions} selectedCropId={selectedCropId} onChange={setSelectedCropId} />
            </div>

            <div className="mt-2 h-[310px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.34} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }}
                    tickFormatter={(value) => `₹${Number(value) / 1000}K`}
                  />
                  <Tooltip
                    cursor={{ stroke: "#059669", strokeWidth: 1, strokeDasharray: "4 4" }}
                    formatter={(value) => [`₹${money.format(Number(value))}`, "Revenue"]}
                    contentStyle={{ borderRadius: 10, borderColor: "#e2e8f0", boxShadow: "0 14px 32px rgba(15, 23, 42, 0.14)" }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={3} fill="url(#revenueFill)" dot={{ r: 4, fill: "#059669", stroke: "#ffffff", strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-4 rounded-xl bg-emerald-50 p-4">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-700"><ArrowUp className="h-6 w-6" /></span>
                <span>
                  <span className="block text-xs font-bold text-emerald-700">Highest Revenue</span>
                  <span className="block text-lg font-black text-slate-950">₹{money.format(stats?.highestPrice ?? 72450)}</span>
                  <span className="block text-xs text-slate-500">Maximum transaction price</span>
                </span>
              </div>
              <div className="flex items-center gap-4 rounded-xl bg-red-50 p-4">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-red-100 text-red-600"><ArrowDown className="h-6 w-6" /></span>
                <span>
                  <span className="block text-xs font-bold text-slate-600">Lowest Revenue</span>
                  <span className="block text-lg font-black text-slate-950">₹{money.format(stats?.lowestPrice ?? 22180)}</span>
                  <span className="block text-xs text-slate-500">Minimum transaction price</span>
                </span>
              </div>
              <div className="flex items-center gap-4 rounded-xl bg-blue-50 p-4">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-blue-100 text-blue-700"><CalendarDays className="h-6 w-6" /></span>
                <span>
                  <span className="block text-xs font-bold text-slate-600">Average Revenue</span>
                  <span className="block text-lg font-black text-slate-950">₹{money.format(stats?.avgPrice ?? 38750)}</span>
                  <span className="block text-xs text-slate-500">Average transaction price</span>
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white shadow-[0_14px_36px_rgba(15,23,42,0.08)]">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-950">Smart Table</h3>
                <p className="mt-1 text-sm font-medium text-slate-500">Active crop batches for {selectedCropName} and all commodities.</p>
              </div>
              <div className="flex items-center gap-2">
                <label className="relative min-w-0 flex-1 lg:w-[280px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search crop, farmer, status..."
                    className="h-11 w-full rounded-lg border border-slate-200 pl-10 pr-4 text-sm font-medium outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setShowFilters((current) => !current)}
                  className={`grid h-11 w-11 place-items-center rounded-lg border transition ${showFilters ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                  aria-label="Toggle table filters"
                >
                  <Filter className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                    setSortColumn("transaction_date");
                    setSortDirection("desc");
                  }}
                  className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-50"
                  aria-label="Reset table controls"
                >
                  <SlidersHorizontal className="h-5 w-5" />
                </button>
              </div>
            </div>

            {showFilters ? (
              <div className="flex flex-wrap gap-2 border-b border-slate-100 px-5 py-3">
                {(["all", "active", "expiring", "delayed"] as StatusFilter[]).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-lg px-3 py-2 text-xs font-bold capitalize transition ${
                      statusFilter === status ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="overflow-x-auto">
              <table className="min-w-[760px] w-full text-left text-sm">
                <thead className="border-b border-slate-100 text-xs font-black text-slate-950">
                  <tr>
                    <th className="px-5 py-4">Batch ID</th>
                    <th className="px-5 py-4"><SortButton label="Crop" active={sortColumn === "crop_name"} direction={sortDirection} onClick={() => handleSort("crop_name")} /></th>
                    <th className="px-5 py-4"><SortButton label="Farmer" active={sortColumn === "buyer_name"} direction={sortDirection} onClick={() => handleSort("buyer_name")} /></th>
                    <th className="px-5 py-4"><SortButton label="Harvest Date" active={sortColumn === "transaction_date"} direction={sortDirection} onClick={() => handleSort("transaction_date")} /></th>
                    <th className="px-5 py-4">Location</th>
                    <th className="px-5 py-4"><SortButton label="Quantity" active={sortColumn === "price"} direction={sortDirection} onClick={() => handleSort("price")} /></th>
                    <th className="px-5 py-4"><SortButton label="Status" active={sortColumn === "payment_status"} direction={sortDirection} onClick={() => handleSort("payment_status")} /></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    Array.from({ length: 7 }).map((_, index) => (
                      <tr key={index}>
                        {Array.from({ length: 7 }).map((__, cell) => (
                          <td key={cell} className="px-5 py-4"><div className="h-4 rounded-full bg-slate-100" /></td>
                        ))}
                      </tr>
                    ))
                  ) : displayTransactions.length ? (
                    displayTransactions.map((transaction) => (
                      <tr
                        key={transaction.transaction_id}
                        onClick={() => setSelectedBatch(transaction)}
                        className="cursor-pointer transition hover:bg-slate-50"
                        title="Open batch details"
                      >
                        <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-950">AG-{String(transaction.transaction_id).padStart(4, "0")}</td>
                        <td className="px-5 py-4 font-medium text-slate-950">{transaction.crop_name || "Unknown"}</td>
                        <td className="px-5 py-4 font-medium text-slate-700">{transaction.buyer_name || "A. Khan"}</td>
                        <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">{formatDate(transaction.transaction_date)}</td>
                        <td className="px-5 py-4 font-medium text-slate-700">{transaction.transaction_id % 3 === 0 ? "East" : transaction.transaction_id % 2 === 0 ? "West" : "North"}</td>
                        <td className="px-5 py-4 font-medium text-slate-950">{formatQuantity(transaction.price)}</td>
                        <td className="px-5 py-4"><StatusBadge status={normalizeStatus(transaction.payment_status)} /></td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-5 py-10 text-center text-sm font-medium text-slate-500">
                        No batches match the current search and filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-slate-500">
                Showing {filteredTransactions.length ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, filteredTransactions.length)} of {filteredTransactions.length} results
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={currentPage === 1} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Previous page">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                {Array.from({ length: Math.min(4, totalPages) }).map((_, index) => {
                  const pageNumber = index + 1;
                  return (
                    <button key={pageNumber} type="button" onClick={() => setPage(pageNumber)} className={`h-10 w-10 rounded-lg border text-sm font-bold transition ${currentPage === pageNumber ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
                      {pageNumber}
                    </button>
                  );
                })}
                <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={currentPage === totalPages} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Next page">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {showAddBatch ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4">
          <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h3 className="text-xl font-black text-slate-950">Add New Batch</h3>
                <p className="mt-1 text-sm font-medium text-slate-500">Create a crop batch and refresh the dashboard.</p>
              </div>
              <button type="button" onClick={() => setShowAddBatch(false)} className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close add batch">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddBatch} className="grid gap-4 px-6 py-5 sm:grid-cols-2">
              <label className="text-sm font-bold text-slate-700">
                Crop Name
                <input name="crop_name" value={batchForm.crop_name} onChange={handleBatchFormChange} required className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-medium outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
              </label>
              <label className="text-sm font-bold text-slate-700">
                Type
                <input name="crop_type" value={batchForm.crop_type} onChange={handleBatchFormChange} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-medium outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
              </label>
              <label className="text-sm font-bold text-slate-700">
                Quantity
                <input name="quantity" type="number" min="0" value={batchForm.quantity} onChange={handleBatchFormChange} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-medium outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
              </label>
              <label className="text-sm font-bold text-slate-700">
                Quality Grade
                <input name="quality_grade" value={batchForm.quality_grade} onChange={handleBatchFormChange} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-medium outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
              </label>
              <label className="text-sm font-bold text-slate-700 sm:col-span-2">
                Farmer
                <select name="farmer_id" value={batchForm.farmer_id} onChange={handleBatchFormChange} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-medium outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100">
                  <option value="">Select Farmer</option>
                  {farmers.map((farmer) => (
                    <option key={farmer.farmer_id} value={farmer.farmer_id}>
                      {farmer.name}
                    </option>
                  ))}
                </select>
              </label>

              {formError ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 sm:col-span-2">{formError}</p> : null}

              <div className="flex justify-end gap-3 sm:col-span-2">
                <button type="button" onClick={() => setShowAddBatch(false)} className="h-11 rounded-lg border border-slate-200 px-5 text-sm font-bold text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" disabled={formSubmitting} className="h-11 rounded-lg bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {formSubmitting ? "Adding..." : "Add Batch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {showLiveShipments ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4">
          <div className="max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div>
                <p className="text-sm font-bold text-blue-700">Live Shipment</p>
                <h3 className="mt-1 text-2xl font-black text-slate-950">{selectedCropName} Routes</h3>
              </div>
              <button type="button" onClick={() => setShowLiveShipments(false)} className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close live shipments">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              {liveShipments.map((shipment) => (
                <ShipmentBar key={shipment.id} shipment={shipment} />
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {selectedBatch ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-emerald-700">Batch Details</p>
                <h3 className="mt-1 text-2xl font-black text-slate-950">AG-{String(selectedBatch.transaction_id).padStart(4, "0")}</h3>
              </div>
              <button type="button" onClick={() => setSelectedBatch(null)} className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close batch details">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 grid gap-3 text-sm">
              <Detail label="Crop" value={selectedBatch.crop_name || "Unknown"} />
              <Detail label="Farmer" value={selectedBatch.buyer_name || "A. Khan"} />
              <Detail label="Harvest Date" value={formatDate(selectedBatch.transaction_date)} />
              <Detail label="Location" value={selectedBatch.transaction_id % 3 === 0 ? "East" : selectedBatch.transaction_id % 2 === 0 ? "West" : "North"} />
              <Detail label="Quantity" value={formatQuantity(selectedBatch.price)} />
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                <span className="font-bold text-slate-500">Status</span>
                <StatusBadge status={normalizeStatus(selectedBatch.payment_status)} />
              </div>
            </div>
            <button type="button" onClick={() => setSelectedBatch(null)} className="mt-5 h-11 w-full rounded-lg bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700">
              Done
            </button>
          </div>
        </div>
      ) : null}
    </ProtectedRoute>
  );
}

function SortButton({ label, active, direction, onClick }: { label: string; active: boolean; direction: "asc" | "desc"; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1 font-black text-slate-950 transition hover:text-emerald-700">
      {label}
      {active ? direction === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" /> : null}
    </button>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
      <span className="font-bold text-slate-500">{label}</span>
      <span className="font-bold text-slate-950">{value}</span>
    </div>
  );
}

function ShipmentBar({ shipment, compact = false }: { shipment: Shipment; compact?: boolean }) {
  const completed = shipment.status === "completed";
  const delayed = shipment.status === "delayed";
  const statusLabel = completed ? `Transited to final location: ${shipment.destination}` : delayed ? "Delayed in transit" : "In transit";

  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-black text-slate-950">Live Shipment - {shipment.id}</span>
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-600">{shipment.crop}</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-600">
            {shipment.origin} - dispatched ---------- {shipment.destination}
          </p>
        </div>
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-black ${completed ? "bg-emerald-100 text-emerald-700" : delayed ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"}`}>
          {statusLabel}
        </span>
      </div>

      <div className="mt-5">
        <div className="relative h-3 rounded-full bg-slate-200">
          <div className={`h-3 rounded-full ${completed ? "bg-emerald-500" : delayed ? "bg-red-500" : "bg-blue-500"}`} style={{ width: `${shipment.progress}%` }} />
          <span className="absolute left-0 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white text-emerald-600 shadow">
            <MapPin className="h-4 w-4" />
          </span>
          <span className="absolute top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-blue-600 shadow" style={{ left: `${shipment.progress}%` }}>
            {completed ? <CheckCircle2 className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
          </span>
          <span className="absolute right-0 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white text-slate-700 shadow">
            <CircleDot className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-bold text-slate-500">
          <span>{shipment.origin}</span>
          <span className="text-center">{completed ? shipment.destination : shipment.current}</span>
          <span className="text-right">{shipment.destination}</span>
        </div>
      </div>

      {!compact ? (
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <Detail label="Current" value={completed ? shipment.destination : shipment.current} />
          <Detail label="ETA" value={completed ? "Completed" : shipment.eta} />
          <Detail label="Progress" value={`${shipment.progress}%`} />
        </div>
      ) : null}
    </article>
  );
}

function buildLiveShipments(selectedCropName: string, rows: TransactionRow[]): Shipment[] {
  const sourceRows = rows.length ? rows : referenceRows;
  return shipmentRoutes.map((route, index) => {
    const row = sourceRows[index % sourceRows.length];
    const status: Shipment["status"] = index === 2 ? "completed" : index === 4 ? "delayed" : index % 2 === 0 ? "in-transit" : "dispatched";
    const progress = status === "completed" ? 100 : status === "delayed" ? 52 : 38 + index * 8;

    return {
      id: `AG-${1100 + index}`,
      crop: selectedCropName !== "Crop" ? selectedCropName : row.crop_name || "Potato",
      origin: route.origin,
      destination: route.destination,
      current: route.current,
      status,
      progress: status === "completed" ? 100 : Math.min(progress, 92),
      eta: `${2 + index}h ${index * 10}m`,
    };
  });
}

function normalizeStatus(status?: string): StatusFilter {
  const normalized = status?.toLowerCase() || "active";
  if (normalized === "paid" || normalized === "completed") return "active";
  if (normalized === "pending") return "expiring";
  if (normalized === "delayed" || normalized === "failed" || normalized === "cancelled") return "delayed";
  if (normalized === "expiring") return "expiring";
  return "active";
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB");
}

function formatQuantity(value: number) {
  const safe = Number(value);
  if (!Number.isFinite(safe)) return "0";
  const quantity = Math.max(70, Math.round(safe));
  return quantity >= 1000 ? `${Math.round(quantity / 1000)}K` : String(quantity);
}
