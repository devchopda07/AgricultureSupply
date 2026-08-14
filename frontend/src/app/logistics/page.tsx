"use client";

import { useEffect, useState } from "react";
import { fetchLogistics, addLogistics } from "@/services/logisticsService";

type Logistics = {
  logistics_id: number;
  vehicle_type?: string;
  transport_cost?: number;
  delivery_time?: string;
  created_at?: string;
};

export default function LogisticsPage() {
  const [logistics, setLogistics] = useState<Logistics[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    vehicle_type: "",
    transport_cost: "",
    delivery_time: "",
  });

  async function loadLogistics() {
    try {
      const data = await fetchLogistics();
      setLogistics(data);
    } catch (error) {
      console.error("Error fetching logistics:", error);
      setErrorMessage("Failed to load logistics data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogistics();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      await addLogistics({
        vehicle_type: formData.vehicle_type,
        transport_cost: formData.transport_cost ? parseFloat(formData.transport_cost) : undefined,
        delivery_time: formData.delivery_time,
      });

      setFormData({ vehicle_type: "", transport_cost: "", delivery_time: "" });
      loadLogistics();
      // notify other pages (dashboard) to refresh
      window.dispatchEvent(new Event("dataUpdated"));
    } catch (err: unknown) {
      console.error("Add logistics error:", err);
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(msg);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-900">Logistics</h1>

      {errorMessage && (
        <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">
          {errorMessage}
        </div>
      )}

      {/* Add Logistics Form */}
      <div className="bg-white shadow-md rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Add New Logistics Entry</h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          <input
            type="text"
            name="vehicle_type"
            placeholder="Vehicle Type (e.g., Truck, Van)"
            value={formData.vehicle_type}
            onChange={handleChange}
            required
            className="border rounded-lg px-4 py-2 text-gray-900"
          />

          <input
            type="number"
            name="transport_cost"
            placeholder="Transport Cost"
            value={formData.transport_cost}
            onChange={handleChange}
            step="0.01"
            className="border rounded-lg px-4 py-2 text-gray-900"
          />

          <input
            type="text"
            name="delivery_time"
            placeholder="Delivery Time (e.g., 2-3 days)"
            value={formData.delivery_time}
            onChange={handleChange}
            className="border rounded-lg px-4 py-2 text-gray-900"
          />

          <button
            type="submit"
            className="col-span-2 bg-green-700 text-white py-2 rounded-lg hover:bg-green-800"
          >
            Add Logistics Entry
          </button>
        </form>
      </div>

      {/* Logistics Table */}
      {loading ? (
        <p className="text-gray-900">Loading logistics data...</p>
      ) : (
        <div className="bg-white shadow-md rounded-xl p-6">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b text-left text-gray-900">
                <th className="py-2 text-gray-900">ID</th>
                <th className="py-2 text-gray-900">Vehicle Type</th>
                <th className="py-2 text-gray-900">Transport Cost</th>
                <th className="py-2 text-gray-900">Delivery Time</th>
                <th className="py-2 text-gray-900">Created At</th>
              </tr>
            </thead>
            <tbody>
              {logistics.length > 0 ? (
                logistics.map((item) => (
                  <tr key={item.logistics_id} className="border-b hover:bg-gray-50">
                    <td className="py-3 text-gray-900">{item.logistics_id}</td>
                    <td className="py-3 text-gray-900">{item.vehicle_type || "-"}</td>
                    <td className="py-3 text-gray-900">
                      {item.transport_cost ? `₹${Number(item.transport_cost).toFixed(2)}` : "-"}
                    </td>
                    <td className="py-3 text-gray-900">{item.delivery_time || "-"}</td>
                    <td className="py-3 text-gray-900">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-gray-500">
                    No logistics entries found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
