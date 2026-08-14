const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export async function fetchWarehouses() {
  const res = await fetch(`${API_BASE}/api/warehouses`);
  if (!res.ok) throw new Error("Failed to fetch warehouses");
  return res.json();
}

export async function addWarehouse(payload: { location: string; storage_capacity?: number; available_space?: number }) {
  const res = await fetch(`${API_BASE}/api/warehouses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to add warehouse");
  }

  return res.json();
}
