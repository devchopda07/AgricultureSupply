const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export async function fetchTransactions() {
  const res = await fetch(`${API_BASE}/api/transactions`);
  if (!res.ok) throw new Error("Failed to fetch transactions");
  return res.json();
}

export async function addTransaction(payload: { price: number; transaction_date?: string; payment_status?: string; crop_id: number; buyer_id: number; logistics_id: number }) {
  const res = await fetch(`${API_BASE}/api/transactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to add transaction");
  }

  return res.json();
}
