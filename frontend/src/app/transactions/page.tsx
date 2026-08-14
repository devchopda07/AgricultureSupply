"use client";

import { useEffect, useState } from "react";
import { fetchCrops } from "@/services/cropService";
import { fetchBuyers } from "@/services/buyerService";
import { fetchLogistics } from "@/services/logisticsService";
import { addTransaction } from "@/services/transactionService";

type CropOpt = { crop_id: number; crop_name: string };
type BuyerOpt = { buyer_id: number; buyer_name: string };
type LogOpt = { logistics_id: number; vehicle_type: string };
type CropResp = { crop_id: number; crop_name: string };
type BuyerResp = { buyer_id: number; buyer_name: string };
type LogResp = { logistics_id: number; vehicle_type: string };

export default function TransactionsPage() {
  const [crops, setCrops] = useState<CropOpt[]>([]);
  const [buyers, setBuyers] = useState<BuyerOpt[]>([]);
  const [logistics, setLogistics] = useState<LogOpt[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({ price: "", transaction_date: "", payment_status: "paid", crop_id: "", buyer_id: "", logistics_id: "" });

  async function loadOptions() {
    try {
      const [c, b, l] = (await Promise.all([fetchCrops(), fetchBuyers(), fetchLogistics()])) as [CropResp[], BuyerResp[], LogResp[]];
      setCrops(c.map((x) => ({ crop_id: x.crop_id, crop_name: x.crop_name })));
      setBuyers(b.map((x) => ({ buyer_id: x.buyer_id, buyer_name: x.buyer_name })));
      setLogistics(l.map((x) => ({ logistics_id: x.logistics_id, vehicle_type: x.vehicle_type })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOptions();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      await addTransaction({
        price: Number(form.price),
        transaction_date: form.transaction_date || new Date().toISOString(),
        payment_status: form.payment_status,
        crop_id: Number(form.crop_id),
        buyer_id: Number(form.buyer_id),
        logistics_id: Number(form.logistics_id),
      });

      // reset and notify dashboard to refresh
      setForm({ price: "", transaction_date: "", payment_status: "paid", crop_id: "", buyer_id: "", logistics_id: "" });
      window.dispatchEvent(new Event("dataUpdated"));
      // reload options in case needed
      loadOptions();
    } catch (err) {
      console.error("Add transaction error:", err);
      setErrorMessage(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-900">Transactions</h1>

      {errorMessage && <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">{errorMessage}</div>}

      <div className="bg-white shadow-md rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">New Transaction</h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          <input name="price" value={form.price} onChange={handleChange} placeholder="Price" required className="border rounded-lg px-4 py-2 text-gray-900" />
          <input
            type="date"
            name="transaction_date"
            value={form.transaction_date}
            onChange={handleChange}
            className="border rounded-lg px-4 py-2 text-gray-900"
          />

          <select name="crop_id" value={form.crop_id} onChange={handleChange} required className="border rounded-lg px-4 py-2 text-gray-900">
            <option value="">Select Crop</option>
            {crops.map((c) => <option key={c.crop_id} value={c.crop_id}>{c.crop_name}</option>)}
          </select>

          <select name="buyer_id" value={form.buyer_id} onChange={handleChange} required className="border rounded-lg px-4 py-2 text-gray-900">
            <option value="">Select Buyer</option>
            {buyers.map((b) => <option key={b.buyer_id} value={b.buyer_id}>{b.buyer_name}</option>)}
          </select>

          <select name="logistics_id" value={form.logistics_id} onChange={handleChange} required className="border rounded-lg px-4 py-2 text-gray-900">
            <option value="">Select Logistics</option>
            {logistics.map((l) => <option key={l.logistics_id} value={l.logistics_id}>{l.vehicle_type}</option>)}
          </select>

          <select name="payment_status" value={form.payment_status} onChange={handleChange} className="border rounded-lg px-4 py-2 text-gray-900">
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>

          <button type="submit" className="col-span-2 bg-green-700 text-white py-2 rounded-lg hover:bg-green-800">Add Transaction</button>
        </form>
      </div>

      {/* Could add a list of recent transactions here; the transactions list component exists in services */}
      {loading ? <p className="text-gray-900">Loading options...</p> : null}
    </div>
  );
}
