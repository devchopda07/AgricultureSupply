"use client";

import { Bell, ChevronDown, LogOut, Menu, Search, User } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { clearSessionAuth } from "@/services/authService";
import { useAuth } from "./AuthProvider";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/farmers": "Farmers",
  "/crops": "Crops",
  "/logistics": "Logistics",
  "/transactions": "Transactions",
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { clearAuth, role, user } = useAuth();
  const title = pageTitles[pathname] ?? "Dashboard";
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (query.trim()) router.push(`/dashboard?search=${encodeURIComponent(query.trim())}`);
  };

  const handleLogout = () => {
    clearSessionAuth();
    clearAuth();
    router.push("/");
  };
  const profileName = user?.name || (role === "admin" ? "Administrator" : role ? role.charAt(0).toUpperCase() + role.slice(1) : "Guest");
  const profileMeta = user?.email || (role ? role.toUpperCase() : "Not signed in");
  const initials = getInitials(profileName, user?.email);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="flex h-[72px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-5">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("toggleSidebar"))}
            className="hidden h-10 w-10 items-center justify-center rounded-lg text-slate-900 transition hover:bg-slate-100 lg:inline-flex"
            aria-label="Toggle navigation"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex min-w-0 items-center gap-4">
            <h1 className="truncate text-lg font-bold text-slate-950 sm:text-xl">{title}</h1>
            <span className="hidden h-5 w-px bg-slate-300 sm:block" />
            <span className="hidden text-sm font-medium text-slate-500 sm:inline">Overview</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative hidden w-[320px] items-center md:flex xl:w-[420px]">
            <Search className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search anything..."
              className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-12 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            />
            <kbd className="pointer-events-none absolute right-4 rounded-md px-2 py-1 text-xs font-semibold text-slate-500">
              Ctrl + K
            </kbd>
          </form>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifications((current) => !current)}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                3
              </span>
            </button>
            {showNotifications ? (
              <div className="absolute right-0 top-12 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
                {["Shipment AG-0318 delayed", "Storage capacity stable", "New farmer joined"].map((item) => (
                  <button key={item} type="button" className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50">
                    {item}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowUserMenu((current) => !current)}
              className="flex items-center gap-3 rounded-lg px-2 py-1.5 transition hover:bg-slate-100"
              aria-label="Open user menu"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-400 text-sm font-black text-emerald-950">
                {initials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-bold leading-4 text-slate-950">{profileName}</span>
                <span className="block max-w-36 truncate text-xs font-semibold text-slate-500">{profileMeta}</span>
              </span>
              <ChevronDown className="hidden h-4 w-4 text-slate-700 sm:block" />
            </button>
            {showUserMenu ? (
              <div className="absolute right-0 top-12 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <button type="button" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  <User className="h-4 w-4" />
                  Profile
                </button>
                <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}

function getInitials(name: string, email?: string) {
  const source = name === "Administrator" && email ? email.split("@")[0] : name;
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (!parts.length) return "A";
  return parts.slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}
