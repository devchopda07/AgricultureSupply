import { getAuthHeader } from "./authService";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export async function fetchDashboardStats() {
  try {
    const authHeader = getAuthHeader() as Record<string, string | undefined>;
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    
    if (authHeader.Authorization) {
      (headers as Record<string, string>)["Authorization"] = authHeader.Authorization;
    }

    const response = await fetch(`${API_BASE}/api/dashboard/kpis`, {
      headers,
    });

    if (!response.ok) return null;

    const body = await response.json();
    return body.data || null;
  } catch (error) {
    console.warn("Dashboard stats unavailable:", error instanceof Error ? error.message : error);
    return null;
  }
}

export async function fetchPriceTrendForCrop(cropId: number | string) {
  const params = new URLSearchParams({ crop_id: String(cropId) });

  const authHeader = getAuthHeader() as Record<string, string | undefined>;
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  if (authHeader.Authorization) {
    (headers as Record<string, string>)["Authorization"] = authHeader.Authorization;
  }

  const response = await fetch(
    `${API_BASE}/api/dashboard/price-trend?${params.toString()}`,
    {
      headers,
    }
  );

  if (!response.ok) return [];

  const body = await response.json();
  const rows = (body.data || []) as { transaction_date: string; price: number | string }[];

  return rows.map((row) => ({
    date: row.transaction_date,
    price: Number(row.price),
  }));
}
