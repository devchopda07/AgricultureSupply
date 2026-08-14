"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ChevronDown,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  PackageCheck,
  Settings,
  Sprout,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import { clearSessionAuth } from "@/services/authService";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin"] },
  { href: "/farmers", label: "Farmers", icon: Users },
  { href: "/crops", label: "Crops", icon: Sprout },
  { href: "/logistics", label: "Logistics", icon: Truck },
  { href: "/transactions", label: "Transactions", icon: PackageCheck, roles: ["admin"] },
  { href: "/dashboard?view=reports", label: "Reports", icon: BarChart3, roles: ["admin"] },
  { href: "/dashboard?view=settings", label: "Settings", icon: Settings, roles: ["admin"] },
];

export default function Sidebar() {
  const { role, user, clearAuth } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  const isAdmin = role === "admin";
  const profileName = user?.name || (isAdmin ? "Administrator" : role ? role.charAt(0).toUpperCase() + role.slice(1) : "Guest");
  const profileMeta = isAdmin ? "Super Admin" : user?.email || "Secure access";
  const initials = getInitials(profileName, user?.email);
  const validItems = navItems.filter((item) => !item.roles || item.roles.includes(role || ""));

  const handleLogout = () => {
    clearSessionAuth();
    clearAuth();
    router.push("/");
    setOpen(false);
  };

  useEffect(() => {
    const handler = () => setCollapsed((current) => !current);
    window.addEventListener("toggleSidebar", handler);
    return () => window.removeEventListener("toggleSidebar", handler);
  }, []);

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 shadow-sm lg:hidden">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-900 text-lime-300">
            <Leaf className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-950">AgriChain</p>
          </div>
        </div>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-900 text-white shadow-sm"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex ${collapsed ? "w-[252px] lg:w-[88px]" : "w-[252px]"} flex-col overflow-y-auto bg-[#004b29] px-4 py-7 text-white shadow-2xl transition-all duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-9 flex items-center justify-between gap-3 px-2">
          <Link href="/dashboard" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-lime-400/10 text-lime-300">
              <Leaf className="h-8 w-8" />
            </span>
            <span className={collapsed ? "lg:hidden" : ""}>
              <span className="block text-2xl font-black leading-6 tracking-tight">AgriChain</span>
            </span>
          </Link>
          <button type="button" className="p-2 text-emerald-100 lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-3 text-sm font-bold">
          {validItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href.split("?")[0];
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex h-[58px] items-center gap-4 rounded-lg px-4 transition ${
                  active ? "bg-emerald-500 text-white shadow-lg shadow-emerald-950/20" : "text-emerald-50 hover:bg-white/10"
                }`}
                onClick={() => setOpen(false)}
              >
                <Icon className="h-6 w-6 shrink-0" />
                <span className={collapsed ? "lg:hidden" : ""}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 space-y-4">
          <button
            type="button"
            onClick={() => setShowAdminMenu((current) => !current)}
            className="flex w-full items-center gap-3 rounded-lg border border-white/15 bg-white/5 p-3 text-left transition hover:bg-white/10"
            aria-label="Open administrator menu"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-400 text-sm font-black text-emerald-950">
              {initials}
            </span>
            <span className={`min-w-0 flex-1 ${collapsed ? "lg:hidden" : ""}`}>
              <span className="block truncate text-sm font-bold">{profileName}</span>
              <span className="block truncate text-xs font-medium text-emerald-100">{profileMeta}</span>
            </span>
            <ChevronDown className={`h-4 w-4 text-emerald-100 ${collapsed ? "lg:hidden" : ""}`} />
          </button>
          {showAdminMenu ? (
            <div className={`rounded-lg border border-white/10 bg-white/10 p-2 ${collapsed ? "lg:hidden" : ""}`}>
              <Link href="/dashboard?view=settings" className="block rounded-md px-3 py-2 text-sm font-semibold hover:bg-white/10" onClick={() => setOpen(false)}>
                Account settings
              </Link>
              <button type="button" onClick={handleLogout} className="block w-full rounded-md px-3 py-2 text-left text-sm font-semibold hover:bg-white/10">
                Sign out
              </button>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-12 w-full items-center gap-4 rounded-lg px-4 text-sm font-bold text-emerald-50 transition hover:bg-white/10"
          >
            <LogOut className="h-6 w-6" />
            <span className={collapsed ? "lg:hidden" : ""}>Logout</span>
          </button>
        </div>
      </aside>

      {open ? <button type="button" className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation overlay" /> : null}
    </>
  );
}

function getInitials(name: string, email?: string) {
  const source = name === "Administrator" && email ? email.split("@")[0] : name;
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (!parts.length) return "A";
  return parts.slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}
