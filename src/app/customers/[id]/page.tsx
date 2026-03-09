"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { downloadWithAuth } from "@/lib/download";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import {
  addDue,
  addPayment,
  getLedger,
  getWhatsAppReminder,
  exportLedgerURL,
} from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { TopBar } from "@/components/TopBar";
import { Card } from "@/components/Card";
import type { LedgerItem, ReminderResponse } from "@/types/baki";

export default function CustomerDetailsPage() {
  // ✅ call useParams first
  const params = useParams<{ id: string }>();
  const customerId = Number(params?.id);

  const { ready } = useRequireAuth();

  const [items, setItems] = useState<LedgerItem[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const [rem, setRem] = useState<ReminderResponse | null>(null);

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

  const noteText = note.trim(); // ✅ capture latest note

  setSaving(true);
  setErr(null);
  try {
    const payload = { amount: n, note: noteText || undefined };

    if (kind === "DUE") await addDue(customerId, payload);
    else await addPayment(customerId, payload);

    setAmount("");
    setNote("");
    await refresh();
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

  // ✅ return conditions AFTER hooks
  if (ready !== true) return null;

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
        <TopBar title={`Customer #${customerId}`} />

        {err && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {err}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card title="Add entry" subtitle="Add due or payment">
            <div className="space-y-3">
              <input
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

                <button
                  onClick={() =>
                    downloadWithAuth(
                      exportLedgerURL(customerId),
                      `ledger-${customerId}.csv`,
                    )
                  }
                  className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
                >
                  Download Ledger CSV
                </button>
              </div>

              {rem && (
                <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm">
                  <div className="font-semibold">Message</div>
                  <p className="mt-1 text-gray-700 whitespace-pre-wrap">
                    {rem.message}
                  </p>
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
                      <th className="px-3 py-2 text-left font-semibold">
                        Type
                      </th>
                      <th className="px-3 py-2 text-left font-semibold">
                        Amount
                      </th>
                      <th className="px-3 py-2 text-left font-semibold">
                        Note
                      </th>
                      <th className="px-3 py-2 text-left font-semibold">
                        Time
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {items.map((it) => (
                      <tr key={it.id}>
                        <td className="px-3 py-2 font-semibold">{it.type}</td>
                        <td className="px-3 py-2">{it.amount} ৳</td>
                        <td className="px-3 py-2">{it.note || "—"}</td>
                        <td className="px-3 py-2 text-gray-600">
                          {it.created_at.replace("T", " ").replace("Z", "")}
                        </td>
                      </tr>
                    ))}
                    {items.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-3 py-3 text-gray-500">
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
    </main>
  );
}
