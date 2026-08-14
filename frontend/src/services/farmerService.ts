const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export async function fetchFarmers() {
  const res = await fetch(`${API_BASE}/api/farmers`);
  if (!res.ok) throw new Error("Failed to fetch farmers");
  return res.json();
}

export async function addFarmer(payload: { name: string; farm_location?: string; contact_number?: string; address?: string }) {
  const res = await fetch(`${API_BASE}/api/farmers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to add farmer");
  }

  return res.json();
}

export async function deleteFarmer(id: number | string) {
  const res = await fetch(`${API_BASE}/api/farmers/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to delete farmer");
  }
  return res.json();
}
