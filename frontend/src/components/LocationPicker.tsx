"use client";

import { useEffect, useState } from "react";
import { fetchCountries, fetchStates, fetchCities } from "@/services/locationService";

type LocationPickerProps = {
  countryId: string;
  stateId: string;
  cityId: string;
  onChange: (next: { countryId: string; stateId: string; cityId: string }) => void;
};

export default function LocationPicker({
  countryId,
  stateId,
  cityId,
  onChange,
}: LocationPickerProps) {
  const [countries, setCountries] = useState<Array<{ country_id: number; country_name: string }>>([]);
  const [states, setStates] = useState<Array<{ state_id: number; state_name: string }>>([]);
  const [cities, setCities] = useState<Array<{ city_id: number; city_name: string }>>([]);

  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  useEffect(() => {
    async function loadCountries() {
      setLoadingCountries(true);
      try {
        const data = await fetchCountries();
        setCountries(data);
      } catch {
        setCountries([]);
      } finally {
        setLoadingCountries(false);
      }
    }
    loadCountries();
  }, []);

  useEffect(() => {
    if (!countryId) {
      setStates([]);
      setCities([]);
      return;
    }
    async function loadStates() {
      setLoadingStates(true);
      try {
        const data = await fetchStates(countryId);
        setStates(data);
      } catch {
        setStates([]);
      } finally {
        setLoadingStates(false);
      }
    }
    loadStates();
  }, [countryId]);

  useEffect(() => {
    if (!stateId) {
      setCities([]);
      return;
    }
    async function loadCities() {
      setLoadingCities(true);
      try {
        const data = await fetchCities(stateId);
        setCities(data);
      } catch {
        setCities([]);
      } finally {
        setLoadingCities(false);
      }
    }
    loadCities();
  }, [stateId]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium mb-1">Country</label>
        <select
          value={countryId}
          onChange={(e) =>
            onChange({ countryId: e.target.value, stateId: "", cityId: "" })
          }
          className="w-full border rounded-lg px-3 py-2"
        >
          <option value="">{loadingCountries ? "Loading..." : "Select country"}</option>
          {countries.map((c) => (
            <option key={c.country_id} value={c.country_id}>
              {c.country_name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">State</label>
        <select
          value={stateId}
          onChange={(e) =>
            onChange({ countryId, stateId: e.target.value, cityId: "" })
          }
          disabled={!countryId}
          className="w-full border rounded-lg px-3 py-2 disabled:bg-gray-100"
        >
          <option value="">{loadingStates ? "Loading..." : "Select state"}</option>
          {states.map((s) => (
            <option key={s.state_id} value={s.state_id}>
              {s.state_name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">City</label>
        <select
          value={cityId}
          onChange={(e) => onChange({ countryId, stateId, cityId: e.target.value })}
          disabled={!stateId}
          className="w-full border rounded-lg px-3 py-2 disabled:bg-gray-100"
        >
          <option value="">{loadingCities ? "Loading..." : "Select city"}</option>
          {cities.map((c) => (
            <option key={c.city_id} value={c.city_id}>
              {c.city_name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

