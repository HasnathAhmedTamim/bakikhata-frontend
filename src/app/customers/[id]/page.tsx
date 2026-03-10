"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";

import { downloadWithAuth } from "@/lib/download";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { addDue, addPayment, getLedger, getWhatsAppReminder, exportLedgerURL } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { TopBar } from "@/components/TopBar";
import { Card } from "@/components/Card";
import { Toasts, useToasts } from "@/components/Toast";
import type { LedgerItem, ReminderResponse } from "@/types/baki";

export default function CustomerDetailsPage() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();

  const customerId = Number(params?.id);
  const customerName = search.get("name") || (Number.isFinite(customerId) ? `Customer #${customerId}` : "Customer");

  const { ready } = useRequireAuth();
  const { toasts, push: pushToast, dismiss: dismissToast } = useToasts();

  const [items, setItems] = useState<LedgerItem[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const [rem, setRem] = useState<ReminderResponse | null>(null);

  const dtf = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    [],
  );

  function fmt(ts: string) {
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? ts : dtf.format(d);
  }

  async function refresh() {
    setErr(null);
    try {
      const data = await getLedger(customerId, 50);
      setItems(Array.isArray(data) ? data : []);
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to load ledger"));
    }
  }

  useEffect(() => {
    if (ready !== true) return;
    if (!customerId || Number.isNaN(customerId)) return;
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, customerId]);

  async function submit(kind: "DUE" | "PAYMENT") {
    const n = Number(amount);
    if (!n || n <= 0) return;

    const noteText = note.trim();

    setSaving(true);
    setErr(null);
    try {
      const payload = { amount: n, note: noteText || undefined };

      if (kind === "DUE") await addDue(customerId, payload);
      else await addPayment(customerId, payload);

      setAmount("");
      setNote("");
      await refresh();
      pushToast(kind === "DUE" ? "Due added" : "Payment saved");
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to save"));
    } finally {
      setSaving(false);
    }
  }

  async function loadReminder() {
    setErr(null);
    try {
      const data = await getWhatsAppReminder(customerId);
      setRem(data);
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to generate reminder"));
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

  if (!customerId || Number.isNaN(customerId)) {
    return (
      <main className="min-h-screen bg-gray-50 text-gray-900">
        <div className="mx-auto max-w-3xl px-4 py-10">
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Invalid customer id in URL.
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
        <TopBar title={customerName} />

        {err && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {err}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card title="Add entry" subtitle="Add due or payment">
            <div className="space-y-3">
              <input
                type="number"
                min={1}
                inputMode="numeric"
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />

              <textarea
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="Note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
              />

              <div className="flex gap-2">
                <button
                  disabled={saving}
                  onClick={() => submit("DUE")}
                  className="w-full rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  Add Due
                </button>
                <button
                  disabled={saving}
                  onClick={() => submit("PAYMENT")}
                  className="w-full rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                >
                  Add Payment
                </button>
              </div>
            </div>
          </Card>

          <div className="lg:col-span-2">
            <Card title="Ledger" subtitle="Latest entries">
              <div className="flex flex-wrap gap-2 mb-3">
                <button
                  onClick={refresh}
                  className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
                >
                  Refresh
                </button>

                <button
                  onClick={loadReminder}
                  className="rounded-lg bg-black px-3 py-2 text-sm font-semibold text-white hover:bg-gray-900"
                >
                  WhatsApp Reminder
                </button>

                <Link
                  href={`/customers/${customerId}/statement?name=${encodeURIComponent(customerName)}`}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Statement
                </Link>

                <button
                  onClick={() => downloadWithAuth(exportLedgerURL(customerId), `ledger-${customerId}.csv`)}
                  className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
                >
                  Download Ledger CSV
                </button>
              </div>

              {rem && (
                <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm">
                  <div className="font-semibold">Message</div>
                  <p className="mt-1 text-gray-700 whitespace-pre-wrap">{rem.message}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => navigator.clipboard.writeText(rem.message)}
                      className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
                    >
                      Copy
                    </button>
                    {rem.wa_link && (
                      <a
                        href={rem.wa_link}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700"
                      >
                        Open WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-gray-700">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold">Type</th>
                      <th className="px-3 py-2 text-left font-semibold">Amount</th>
                      <th className="px-3 py-2 text-left font-semibold">Note</th>
                      <th className="px-3 py-2 text-left font-semibold">Time</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {items.map((it) => {
                      const rowCls = it.type === "DUE" ? "bg-red-50" : "bg-green-50";
                      const badgeCls =
                        it.type === "DUE"
                          ? "bg-red-200 text-red-800"
                          : "bg-green-200 text-green-800";

                      return (
                        <tr key={it.id} className={rowCls}>
                          <td className="px-3 py-2">
                            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badgeCls}`}>
                              {it.type}
                            </span>
                          </td>
                          <td className="px-3 py-2 font-semibold">{it.amount} ৳</td>
                          <td className="px-3 py-2">{it.note || "—"}</td>
                          <td className="px-3 py-2 text-gray-600">{fmt(it.created_at)}</td>
                        </tr>
                      );
                    })}

                    {items.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-3 py-10 text-center text-gray-500">
                          No entries yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>
      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </main>
  );
}