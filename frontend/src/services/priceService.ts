export async function fetchPriceData(commodity: string) {
  try {
    const response = await fetch(
      `http://localhost:5000/api/prices?commodity=${commodity}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    return [];
  }
}