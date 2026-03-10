"use client";

import { useEffect, useState } from "react";
import type { ReminderResponse, ReminderLog } from "@/types/baki";
import { getWhatsAppReminder, getReminderHistory } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { Modal } from "@/components/Modal";

export function ReminderModal({
  open,
  customerId,
  customerName,
  onClose,
}: {
  open: boolean;
  customerId: number | null;
  customerName: string;
  onClose: () => void;
}) {
  const [data, setData] = useState<ReminderResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [history, setHistory] = useState<ReminderLog[]>([]);

  useEffect(() => {
    if (!open || !customerId) return;

    setLoading(true);
    setErr(null);
    setData(null);
    setHistory([]);

    getWhatsAppReminder(customerId)
      .then(setData)
      .catch((e: unknown) =>
        setErr(getErrorMessage(e, "Failed to generate reminder")),
      )
      .finally(() => setLoading(false));

    // Load history separately (non-fatal)
    getReminderHistory(customerId)
      .then(setHistory)
      .catch(() => {
        // silently fail
      });
  }, [open, customerId]);

  async function copy() {
    if (!data?.message) return;
    await navigator.clipboard.writeText(data.message);
  }

  const dtf = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

  return (
    <Modal
      open={open}
      title={`WhatsApp Reminder — ${customerName}`}
      onClose={onClose}
    >
      {loading && (
        <div className="text-sm text-gray-600">Generating message…</div>
      )}

      {err && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {err}
        </div>
      )}

      {data && (
        <div className="space-y-3">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm">
            <div className="text-gray-600">
              Balance: <b>{data.balance} ৳</b>
            </div>
            <div className="mt-2 font-semibold">Message</div>
            <p className="mt-1 whitespace-pre-wrap text-gray-800">
              {data.message}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={copy}
              className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
            >
              Copy
            </button>

            {data.wa_link ? (
              <a
                href={data.wa_link}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700"
              >
                Open WhatsApp
              </a>
            ) : (
              <span className="text-xs text-gray-500 self-center">
                WhatsApp link unavailable (missing/invalid phone).
              </span>
            )}
          </div>
        </div>
      )}

      {/* Reminder history */}
      {history.length > 0 && (
        <div className="mt-4 border-t pt-4">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Previous reminders
          </div>
          <div className="space-y-2">
            {history.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-xs"
              >
                <div className="text-gray-500 mb-1">
                  {dtf.format(new Date(log.created_at))}
                </div>
                <div className="text-gray-700">
                  {log.message.slice(0, 100)}
                  {log.message.length > 100 ? "…" : ""}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
