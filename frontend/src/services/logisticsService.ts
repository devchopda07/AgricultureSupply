const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export async function fetchLogistics() {
  const res = await fetch(`${API_BASE}/api/logistics`);
  if (!res.ok) throw new Error("Failed to fetch logistics");
  return res.json();
}

export async function addLogistics(payload: { vehicle_type: string; transport_cost?: number; delivery_time?: string }) {
  const res = await fetch(`${API_BASE}/api/logistics`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to add logistics entry");
  }

  return res.json();
}
