"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useRequireAuth } from "@/hooks/useRequireAuth";
import { getSummary, exportCustomersURL } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { TopBar } from "@/components/TopBar";
import { Card } from "@/components/Card";
import type { DashboardSummary } from "@/types/baki";
import { downloadWithAuth } from "@/lib/download";

export default function DashboardPage() {
  const { ready } = useRequireAuth();

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (ready !== true) return;

    getSummary()
      .then(setSummary)
      .catch((e: unknown) => setErr(getErrorMessage(e, "Failed to load summary")));
  }, [ready]);

  if (ready !== true) {
    return (
      <main className="min-h-screen bg-gray-50 text-gray-900">
        <div className="mx-auto max-w-3xl px-4 py-10">
          <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700">
            Checking session...
          </div>
        </div>
      </main>
    );
  }

  const customersCount = summary?.customers ?? null;

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
        <TopBar title="Dashboard" />

        {err && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {err}
          </div>
        )}

        {/* ✅ Empty state CTA */}
        {customersCount === 0 && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-lg font-semibold">Welcome to BakiKhata+</div>
                <div className="mt-1 text-sm text-gray-600">
                  Add your first customer to start tracking dues and payments.
                </div>
              </div>

              <Link
                href="/customers"
                className="inline-flex items-center justify-center rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900"
              >
                Add first customer
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Card title="Total Due" subtitle="Net due across all customers">
            <div className="text-3xl font-bold">{summary?.total_due ?? "—"} ৳</div>
          </Card>

          <Card title="Paid This Month" subtitle="Payments received this month">
            <div className="text-3xl font-bold">{summary?.paid_this_month ?? "—"} ৳</div>
          </Card>

          <Card title="Customers" subtitle="Total customers in your book">
            <div className="text-3xl font-bold">{summary?.customers ?? "—"}</div>
          </Card>
        </div>

        <Card title="Exports" subtitle="Download CSV files">
          <div className="flex flex-wrap gap-2 items-start">
            <button
              onClick={() => downloadWithAuth(exportCustomersURL(), "customers.csv")}
              className="rounded-lg bg-black px-3 py-2 text-sm font-semibold text-white hover:bg-gray-900"
            >
              Download Customers CSV
            </button>
          </div>
        </Card>
      </div>
    </main>
  );
}