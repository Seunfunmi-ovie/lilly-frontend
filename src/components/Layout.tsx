import React from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Bell,
  BookOpen,
  HeartHandshake,
  Home,
  LogOut,
  PawPrint,
  RefreshCw,
  Settings,
  Stethoscope,
  WifiOff,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isOnline, queuedCount, logout, syncOfflineNow } = useAuth();
  const isVet = user?.role === "vet_doctor";

  const navItems = isVet
    ? [
        { to: "/", label: "Patients", icon: Stethoscope },
        { to: "/library", label: "Vet Wisdom", icon: BookOpen },
        { to: "/settings", label: "Prefs", icon: Settings },
      ]
    : [
        { to: "/", label: "Home", icon: Home },
        { to: "/pets", label: "My Pack", icon: PawPrint },
        { to: "/library", label: "Vet Wisdom", icon: BookOpen },
        { to: "/reminders", label: "Nudges", icon: Bell },
        { to: "/settings", label: "Prefs", icon: Settings },
      ];

  return (
    <div className="min-h-screen bg-[#FFFBF5] pb-24 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-orange-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-sm transition group-hover:scale-105">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="font-display text-lg font-bold tracking-tight text-stone-900">
                Lilly
              </div>
              <div className="text-[11px] font-semibold text-orange-700">
                Happy Pets · Calm Humans
              </div>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-2xl px-3.5 py-2 text-sm font-bold transition ${
                    isActive
                      ? "bg-orange-100 text-orange-800 shadow-sm"
                      : "text-stone-600 hover:bg-orange-50/70 hover:text-stone-900"
                  }`
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                Offline mode
              </span>
            )}
            {queuedCount > 0 && (
              <button
                type="button"
                onClick={() => void syncOfflineNow()}
                className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800 hover:bg-orange-200"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Sync {queuedCount} tap{queuedCount > 1 ? "s" : ""}
              </button>
            )}
            <span className="hidden rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-700 sm:inline">
              Hi, {user?.name} 👋
            </span>
            <button
              type="button"
              onClick={logout}
              aria-label="Log out"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-600 hover:bg-stone-100"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Leave</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>

      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-3 left-3 right-3 z-30 flex justify-around rounded-2xl border border-orange-100 bg-white/95 py-2 shadow-lg backdrop-blur md:hidden"
      >
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-bold ${
                isActive ? "text-orange-600" : "text-stone-500"
              }`
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
