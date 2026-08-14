"use client";

import { useEffect, useState } from "react";
import { fetchFarmers, addFarmer, deleteFarmer } from "@/services/farmerService";

type Farmer = {
  farmer_id: number;
  name: string;
  farm_location: string;
  contact_number: string;
  address: string;
};

export default function FarmersPage() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    farm_location: "",
    contact_number: "",
    address: "",
  });

  async function loadFarmers() {
    try {
      const data = await fetchFarmers();
      setFarmers(data);
    } catch (error) {
      console.error("Error fetching farmers:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFarmers();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await addFarmer(formData);
      setFormData({ name: "", farm_location: "", contact_number: "", address: "" });
      loadFarmers();
      // notify other pages (dashboard) to refresh
      window.dispatchEvent(new Event("dataUpdated"));
    } catch (err: unknown) {
      console.error("Add farmer error:", err);
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(msg);
    }
  };

  const handleDelete = async (id: number) => {
    setErrorMessage("");

    try {
      await deleteFarmer(id);
      loadFarmers();
      window.dispatchEvent(new Event("dataUpdated"));
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-900">Farmers</h1>

      {errorMessage && (
        <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">
          {errorMessage}
        </div>
      )}

      {/* Add Farmer Form */}
      <div className="bg-white shadow-md rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Add New Farmer</h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={formData.name}
            onChange={handleChange}
            required
            className="border rounded-lg px-4 py-2 text-gray-900"
          />

          <input
            type="text"
            name="farm_location"
            placeholder="Farm Location"
            value={formData.farm_location}
            onChange={handleChange}
            required
            className="border rounded-lg px-4 py-2 text-gray-900"
          />

          <input
            type="text"
            name="contact_number"
            placeholder="Contact Number"
            value={formData.contact_number}
            onChange={handleChange}
            required
            className="border rounded-lg px-4 py-2 text-gray-900"
          />

          <input
            type="text"
            name="address"
            placeholder="Address"
            value={formData.address}
            onChange={handleChange}
            required
            className="border rounded-lg px-4 py-2 text-gray-900"
          />

          <button
            type="submit"
            className="col-span-2 bg-green-700 text-white py-2 rounded-lg hover:bg-green-800"
          >
            Add Farmer
          </button>
        </form>
      </div>

      {/* Farmers Table */}
      {loading ? (
        <p className="text-gray-900">Loading farmers...</p>
      ) : (
        <div className="bg-white shadow-md rounded-xl p-6">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b text-left text-gray-900">
                <th className="py-2 text-gray-900">ID</th>
                <th className="py-2 text-gray-900">Name</th>
                <th className="py-2 text-gray-900">Location</th>
                <th className="py-2 text-gray-900">Contact</th>
                <th className="py-2 text-gray-900">Address</th>
                <th className="py-2 text-gray-900">Action</th>
              </tr>
            </thead>
            <tbody>
              {farmers.map((farmer) => (
                <tr key={farmer.farmer_id} className="border-b">
                  <td className="py-2 text-gray-900">{farmer.farmer_id}</td>
                  <td className="py-2 text-gray-900">{farmer.name}</td>
                  <td className="py-2 text-gray-900">{farmer.farm_location}</td>
                  <td className="py-2 text-gray-900">{farmer.contact_number}</td>
                  <td className="py-2 text-gray-900">{farmer.address}</td>
                  <td className="py-2">
                    <button
                      onClick={() => handleDelete(farmer.farmer_id)}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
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