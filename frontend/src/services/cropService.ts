const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export async function fetchCrops() {
  const res = await fetch(`${API_BASE}/api/crops`);
  if (!res.ok) throw new Error("Failed to fetch crops");
  return res.json();
}

export async function addCrop(payload: { crop_name: string; crop_type?: string; quantity?: number; quality_grade?: string; farmer_id?: number }) {
  const res = await fetch(`${API_BASE}/api/crops`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to add crop");
  }

  return res.json();
}

export async function deleteCrop(id: number | string) {
  const res = await fetch(`${API_BASE}/api/crops/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to delete crop");
  }
  return res.json();
}
