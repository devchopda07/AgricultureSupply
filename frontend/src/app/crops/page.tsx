"use client";

import { useEffect, useState } from "react";
import { fetchCrops, addCrop, deleteCrop } from "@/services/cropService";
import { fetchFarmers } from "@/services/farmerService";

type Crop = {
  crop_id: number;
  crop_name: string;
  crop_type?: string;
  quantity?: number;
  quality_grade?: string;
  farmer_id?: number;
  farmer_name?: string;
};
type Farmer = {
  farmer_id: number;
  name: string;
  farm_location?: string;
  contact_number?: string;
  address?: string;
};

export default function CropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [form, setForm] = useState({ crop_name: "", crop_type: "", quantity: "", quality_grade: "", farmer_id: "" });

  async function load() {
    try {
  const [c, f] = await Promise.all([fetchCrops(), fetchFarmers()]);
      setCrops(c);
  setFarmers(f);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      await addCrop({
        crop_name: form.crop_name,
        crop_type: form.crop_type,
        quantity: Number(form.quantity || 0),
        quality_grade: form.quality_grade,
        farmer_id: Number(form.farmer_id) || undefined,
      });

      setForm({ crop_name: "", crop_type: "", quantity: "", quality_grade: "", farmer_id: "" });
      await load();
      window.dispatchEvent(new Event("dataUpdated"));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(msg);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteCrop(id);
      await load();
      window.dispatchEvent(new Event("dataUpdated"));
    } catch (err) {
      console.error(err);
      setErrorMessage(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-900">Crops</h1>

      {errorMessage && <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">{errorMessage}</div>}

      <div className="bg-white shadow-md rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Add New Crop</h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          <input name="crop_name" value={form.crop_name} onChange={handleChange} placeholder="Crop Name" required className="border rounded-lg px-4 py-2 text-gray-900" />
          <input name="crop_type" value={form.crop_type} onChange={handleChange} placeholder="Type" className="border rounded-lg px-4 py-2 text-gray-900" />
          <input name="quantity" value={form.quantity} onChange={handleChange} placeholder="Quantity" className="border rounded-lg px-4 py-2 text-gray-900" />
          <input name="quality_grade" value={form.quality_grade} onChange={handleChange} placeholder="Quality Grade" className="border rounded-lg px-4 py-2 text-gray-900" />

          <select name="farmer_id" value={form.farmer_id} onChange={handleChange} className="border rounded-lg px-4 py-2 text-gray-900">
            <option value="">Select Farmer</option>
            {farmers.map((f) => (
              <option key={f.farmer_id} value={f.farmer_id}>{f.name}</option>
            ))}
          </select>

          <button type="submit" className="col-span-2 bg-green-700 text-white py-2 rounded-lg hover:bg-green-800">Add Crop</button>
        </form>
      </div>

      {loading ? <p className="text-gray-900">Loading crops...</p> : (
        <div className="bg-white shadow-md rounded-xl p-6">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b text-left text-gray-900">
                <th className="py-2 text-gray-900">ID</th>
                <th className="py-2 text-gray-900">Name</th>
                <th className="py-2 text-gray-900">Type</th>
                <th className="py-2 text-gray-900">Qty</th>
                <th className="py-2 text-gray-900">Grade</th>
                <th className="py-2 text-gray-900">Farmer</th>
                <th className="py-2 text-gray-900">Action</th>
              </tr>
            </thead>
            <tbody>
              {crops.map((c) => (
                <tr key={c.crop_id} className="border-b">
                  <td className="py-2 text-gray-900">{c.crop_id}</td>
                  <td className="py-2 text-gray-900">{c.crop_name}</td>
                  <td className="py-2 text-gray-900">{c.crop_type}</td>
                  <td className="py-2 text-gray-900">{c.quantity}</td>
                  <td className="py-2 text-gray-900">{c.quality_grade}</td>
                  <td className="py-2 text-gray-900">{c.farmer_name || "-"}</td>
                  <td className="py-2">
                    <button onClick={() => handleDelete(c.crop_id)} className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
