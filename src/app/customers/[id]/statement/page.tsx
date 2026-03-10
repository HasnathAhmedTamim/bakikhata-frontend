"use client";

import { useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";

import { useRequireAuth } from "@/hooks/useRequireAuth";
import { getStatement } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { TopBar } from "@/components/TopBar";
import type { StatementResponse } from "@/types/baki";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function firstOfMonthStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
}

export default function StatementPage() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();

  const customerId = Number(params?.id);
  const customerName =
    search.get("name") ||
    (Number.isFinite(customerId) ? `Customer #${customerId}` : "Customer");

  const { ready } = useRequireAuth();

  const [from, setFrom] = useState(firstOfMonthStr());
  const [to, setTo] = useState(todayStr());
  const [stmt, setStmt] = useState<StatementResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const dtf = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }),
    [],
  );

  async function generate() {
    setLoading(true);
    setErr(null);
    setStmt(null);
    try {
      const data = await getStatement(customerId, from, to);
      setStmt(data);
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to generate statement"));
    } finally {
      setLoading(false);
    }
  }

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
    <main className="min-h-screen bg-gray-50 text-gray-900 print:bg-white">
      <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
        {/* Screen: header */}
        <div className="print:hidden">
          <TopBar title={`Statement — ${customerName}`} />
        </div>

        {/* Print: header */}
        <div className="hidden print:block mb-4">
          <div className="text-2xl font-bold">BakiKhata+</div>
          <div className="text-lg font-semibold mt-1">Account Statement</div>
          <div className="text-sm text-gray-600 mt-1">Customer: {customerName}</div>
          {stmt && (
            <div className="text-sm text-gray-600">
              Period: {stmt.from_date} — {stmt.to_date}
            </div>
          )}
        </div>

        {/* Back link */}
        <div className="print:hidden">
          <Link
            href={`/customers/${customerId}?name=${encodeURIComponent(customerName)}`}
            className="text-sm text-gray-500 hover:underline"
          >
            ← Back to {customerName}
          </Link>
        </div>

        {/* Controls */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 print:hidden">
          <h2 className="text-lg font-semibold">Generate Statement</h2>
          <p className="mt-1 text-sm text-gray-600">
            Select a date range to view the account statement with a running balance.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-sm font-medium mb-1">From</label>
              <input
                type="date"
                title="From date"
                className="rounded-lg border px-3 py-2 text-sm"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">To</label>
              <input
                type="date"
                title="To date"
                className="rounded-lg border px-3 py-2 text-sm"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
            <button
              onClick={generate}
              disabled={loading}
              className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900 disabled:opacity-60"
            >
              {loading ? "Generating…" : "Generate"}
            </button>
            {stmt && (
              <button
                onClick={() => window.print()}
                className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
              >
                🖨 Print / Save PDF
              </button>
            )}
          </div>
        </div>

        {err && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 print:hidden">
            {err}
          </div>
        )}

        {stmt && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 print:shadow-none print:ring-0 print:p-0">
            {/* Summary row */}
            <div className="flex flex-wrap gap-8 mb-6">
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">
                  Opening Balance
                </div>
                <div
                  className={`text-xl font-bold mt-1 ${
                    stmt.opening_balance >= 0 ? "text-red-700" : "text-green-700"
                  }`}
                >
                  {stmt.opening_balance >= 0 ? "Due" : "Advance"}{" "}
                  {Math.abs(stmt.opening_balance)} ৳
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">
                  Closing Balance
                </div>
                <div
                  className={`text-xl font-bold mt-1 ${
                    stmt.closing_balance >= 0 ? "text-red-700" : "text-green-700"
                  }`}
                >
                  {stmt.closing_balance >= 0 ? "Due" : "Advance"}{" "}
                  {Math.abs(stmt.closing_balance)} ৳
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">
                  Entries in Period
                </div>
                <div className="text-xl font-bold mt-1">{stmt.entries.length}</div>
              </div>
            </div>

            {/* Statement table */}
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Date &amp; Time</th>
                    <th className="px-3 py-2 text-left font-semibold">Type</th>
                    <th className="px-3 py-2 text-right font-semibold">Amount ৳</th>
                    <th className="px-3 py-2 text-left font-semibold">Note</th>
                    <th className="px-3 py-2 text-right font-semibold">Running Balance ৳</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {/* Opening balance row */}
                  <tr className="bg-blue-50">
                    <td
                      className="px-3 py-2 text-xs text-gray-600 italic"
                      colSpan={2}
                    >
                      Opening Balance
                    </td>
                    <td className="px-3 py-2" colSpan={2} />
                    <td
                      className={`px-3 py-2 text-right font-bold ${
                        stmt.opening_balance >= 0 ? "text-red-700" : "text-green-700"
                      }`}
                    >
                      {stmt.opening_balance >= 0 ? "" : "−"}
                      {Math.abs(stmt.opening_balance)}
                    </td>
                  </tr>

                  {stmt.entries.map((row) => {
                    const isDue = row.type === "DUE";
                    return (
                      <tr
                        key={row.id}
                        className={isDue ? "bg-red-50/40" : "bg-green-50/40"}
                      >
                        <td className="px-3 py-2 text-xs text-gray-500 whitespace-nowrap">
                          {dtf.format(new Date(row.created_at))}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                              isDue
                                ? "bg-red-200 text-red-800"
                                : "bg-green-200 text-green-800"
                            }`}
                          >
                            {row.type}
                          </span>
                        </td>
                        <td
                          className={`px-3 py-2 text-right font-semibold ${
                            isDue ? "text-red-700" : "text-green-700"
                          }`}
                        >
                          {isDue ? "+" : "−"}
                          {row.amount}
                        </td>
                        <td className="px-3 py-2 text-gray-600">{row.note || "—"}</td>
                        <td
                          className={`px-3 py-2 text-right font-bold ${
                            row.running_balance >= 0 ? "text-red-700" : "text-green-700"
                          }`}
                        >
                          {row.running_balance >= 0 ? "" : "−"}
                          {Math.abs(row.running_balance)}
                        </td>
                      </tr>
                    );
                  })}

                  {stmt.entries.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-3 py-10 text-center text-gray-500"
                      >
                        No entries in this period.
                      </td>
                    </tr>
                  )}

                  {/* Closing balance row */}
                  <tr className="bg-blue-50 font-semibold">
                    <td
                      className="px-3 py-2 text-xs text-gray-600 italic"
                      colSpan={2}
                    >
                      Closing Balance
                    </td>
                    <td className="px-3 py-2" colSpan={2} />
                    <td
                      className={`px-3 py-2 text-right font-bold text-base ${
                        stmt.closing_balance >= 0 ? "text-red-700" : "text-green-700"
                      }`}
                    >
                      {stmt.closing_balance >= 0 ? "" : "−"}
                      {Math.abs(stmt.closing_balance)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
