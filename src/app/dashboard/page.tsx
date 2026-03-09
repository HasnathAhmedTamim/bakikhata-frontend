"use client";

import { useEffect, useState } from "react";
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
      .catch((e: unknown) =>
        setErr(getErrorMessage(e, "Failed to load summary")),
      );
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

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
        <TopBar title="Dashboard" />

        {err && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {err}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Card title="Total Due" subtitle="Net due across all customers">
            <div className="text-3xl font-bold">
              {summary?.total_due ?? "—"} ৳
            </div>
          </Card>

          <Card title="Paid This Month" subtitle="Payments received this month">
            <div className="text-3xl font-bold">
              {summary?.paid_this_month ?? "—"} ৳
            </div>
          </Card>

          <Card title="Customers" subtitle="Total customers in your book">
            <div className="text-3xl font-bold">
              {summary?.customers ?? "—"}
            </div>
          </Card>
        </div>

        <Card title="Exports" subtitle="Download CSV files">
          <div className="flex flex-wrap gap-2 items-start">
            <button
              onClick={() =>
                downloadWithAuth(exportCustomersURL(), "customers.csv")
              }
              className="rounded-lg bg-black px-3 py-2 text-sm font-semibold text-white hover:bg-gray-900"
            >
              Download Customers CSV
            </button>

            {/* <p className="text-xs text-gray-500 max-w-xl">
              Note: protected CSV downloads need Authorization header. Next
              we’ll add a proper “Download” button that fetches with token.
            </p> */}
          </div>
        </Card>
      </div>
    </main>
  );
}
