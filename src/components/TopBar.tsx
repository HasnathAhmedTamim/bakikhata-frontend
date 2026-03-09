"use client";

import Link from "next/link";
import { clearToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

export function TopBar({ title }: { title: string }) {
  const router = useRouter();

  function logout() {
    clearToken();
    router.replace("/login");
  }

  return (
    <header className="flex items-center justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-gray-600">BakiKhata+ — Smart Due Ledger</p>
      </div>

      <div className="flex gap-2">
        <Link className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50" href="/dashboard">
          Dashboard
        </Link>
        <Link className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50" href="/customers">
          Customers
        </Link>
        <button onClick={logout} className="rounded-lg bg-black px-3 py-2 text-sm font-semibold text-white hover:bg-gray-900">
          Logout
        </button>
      </div>
    </header>
  );
}