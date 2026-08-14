const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export async function fetchBuyers() {
  const res = await fetch(`${API_BASE}/api/buyers`);
  if (!res.ok) throw new Error("Failed to fetch buyers");
  return res.json();
}

export async function addBuyer(payload: { buyer_name: string; contact_number?: string; buyer_type?: string }) {
  const res = await fetch(`${API_BASE}/api/buyers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to add buyer");
  }

  return res.json();
}
