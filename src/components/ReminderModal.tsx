"use client";

import { useEffect, useState } from "react";
import type { ReminderResponse } from "@/types/baki";
import { getWhatsAppReminder } from "@/lib/api";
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

  useEffect(() => {
    if (!open || !customerId) return;

    setLoading(true);
    setErr(null);
    setData(null);

    getWhatsAppReminder(customerId)
      .then(setData)
      .catch((e: unknown) =>
        setErr(getErrorMessage(e, "Failed to generate reminder")),
      )
      .finally(() => setLoading(false));
  }, [open, customerId]);

  async function copy() {
    if (!data?.message) return;
    await navigator.clipboard.writeText(data.message);
  }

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
    </Modal>
  );
}
