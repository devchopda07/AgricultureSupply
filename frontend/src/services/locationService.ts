const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export async function fetchCountries() {
  const res = await fetch(`${API_BASE}/api/locations/countries`);
  if (!res.ok) throw new Error("Failed to fetch countries");
  const body = await res.json();
  return body.data || [];
}

export async function fetchStates(countryId: number | string) {
  const res = await fetch(`${API_BASE}/api/locations/states/${countryId}`);
  if (!res.ok) throw new Error("Failed to fetch states");
  const body = await res.json();
  return body.data || [];
}

export async function fetchCities(stateId: number | string) {
  const res = await fetch(`${API_BASE}/api/locations/cities/${stateId}`);
  if (!res.ok) throw new Error("Failed to fetch cities");
  const body = await res.json();
  return body.data || [];
}

