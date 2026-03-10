"use client";

import Link from "next/link";
import { useState } from "react";
import { clearToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

export function TopBar({ title }: { title: string }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  function logout() {
    clearToken();
    router.replace("/login");
  }

  return (
    <header>
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-gray-600">BakiKhata+ — Smart Due Ledger</p>
        </div>

        {/* Desktop nav */}
        <div className="hidden sm:flex gap-2">
          <Link
            className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
            href="/dashboard"
          >
            Dashboard
          </Link>
          <Link
            className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
            href="/customers"
          >
            Customers
          </Link>
          <button
            onClick={logout}
            className="rounded-lg bg-black px-3 py-2 text-sm font-semibold text-white hover:bg-gray-900"
          >
            Logout
          </button>
        </div>

        {/* Mobile hamburger button */}
        <button
          className="sm:hidden rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-bold"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="sm:hidden mt-2 flex flex-col gap-1 rounded-lg border border-gray-200 bg-white p-2 shadow-md">
          <Link
            className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            href="/dashboard"
            onClick={() => setMenuOpen(false)}
          >
            Dashboard
          </Link>
          <Link
            className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            href="/customers"
            onClick={() => setMenuOpen(false)}
          >
            Customers
          </Link>
          <button
            onClick={() => {
              setMenuOpen(false);
              logout();
            }}
            className="rounded-lg bg-black px-3 py-2 text-left text-sm font-semibold text-white hover:bg-gray-900"
          >
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
