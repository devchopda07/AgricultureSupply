"use client";

import { FormEvent, useState } from "react";
import { register } from "@/services/authService";
import LocationPicker from "@/components/LocationPicker";

type Role = "farmer" | "buyer" | "logistics";

export default function RegisterPage() {
  const [role, setRole] = useState<Role>("farmer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [name, setName] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [buyerType, setBuyerType] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [transportCost, setTransportCost] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");

  const [location, setLocation] = useState({
    countryId: "",
    stateId: "",
    cityId: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!location.cityId) {
      setErrorMessage("Please select a city.");
      return;
    }

    try {
      setSubmitting(true);

      const city_id = Number(location.cityId);
      let payload: Record<string, unknown> = {
        email,
        password,
        role,
        city_id,
      };

      if (role === "farmer") {
        payload = {
          ...payload,
          name,
          contact_number: contactNumber || undefined,
        };
      } else if (role === "buyer") {
        payload = {
          ...payload,
          buyer_name: buyerName,
          contact_number: contactNumber || undefined,
          buyer_type: buyerType || undefined,
        };
      } else if (role === "logistics") {
        payload = {
          ...payload,
          vehicle_type: vehicleType || undefined,
          transport_cost: transportCost ? Number(transportCost) : undefined,
          delivery_time: deliveryTime || undefined,
        };
      }

      await register(payload);
      setSuccessMessage("Registration successful. You can now log in.");
      setEmail("");
      setPassword("");
      setName("");
      setBuyerName("");
      setContactNumber("");
      setBuyerType("");
      setVehicleType("");
      setTransportCost("");
      setDeliveryTime("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Register</h1>

      {errorMessage && (
        <div className="mb-4 rounded-lg bg-red-100 text-red-700 px-4 py-2 text-sm">
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="mb-4 rounded-lg bg-green-100 text-green-700 px-4 py-2 text-sm">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-xl shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-900">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border rounded-lg px-3 py-2 text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-900">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full border rounded-lg px-3 py-2 text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-900">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full border rounded-lg px-3 py-2 text-gray-900"
            >
              <option value="farmer">Farmer</option>
              <option value="buyer">Buyer</option>
              <option value="logistics">Logistics</option>
            </select>
          </div>
        </div>

        {role === "farmer" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-900">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full border rounded-lg px-3 py-2 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-900">Contact Number</label>
              <input
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-gray-900"
              />
            </div>
          </div>
        )}

        {role === "buyer" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-900">Buyer Name</label>
              <input
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                required
                className="w-full border rounded-lg px-3 py-2 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-900">Contact Number</label>
              <input
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-900">Buyer Type</label>
              <input
                value={buyerType}
                onChange={(e) => setBuyerType(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-gray-900"
              />
            </div>
          </div>
        )}

        {role === "logistics" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-900">Vehicle Type</label>
              <input
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-900">Transport Cost</label>
              <input
                type="number"
                value={transportCost}
                onChange={(e) => setTransportCost(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-900">Delivery Time</label>
              <input
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-gray-900"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-900">Location</label>
          <LocationPicker
            countryId={location.countryId}
            stateId={location.stateId}
            cityId={location.cityId}
            onChange={setLocation}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2 rounded-lg bg-green-700 text-white hover:bg-green-800 disabled:opacity-60"
        >
          {submitting ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  );
}

