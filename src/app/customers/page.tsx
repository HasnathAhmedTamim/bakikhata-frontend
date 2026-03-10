"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useRequireAuth } from "@/hooks/useRequireAuth";
import { createCustomer, deleteCustomer, listCustomers } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { TopBar } from "@/components/TopBar";
import { Card } from "@/components/Card";
import { ReminderModal } from "@/components/ReminderModal";
import type { Customer } from "@/types/baki";

export default function CustomersPage() {
  const { ready } = useRequireAuth();

  const [items, setItems] = useState<Customer[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  const [remOpen, setRemOpen] = useState(false);
  const [remCustomerId, setRemCustomerId] = useState<number | null>(null);
  const [remCustomerName, setRemCustomerName] = useState("");

  async function refresh() {
    setErr(null);
    try {
      const data = await listCustomers();
      setItems(data);
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to load customers"));
    }
  }

  useEffect(() => {
    if (ready !== true) return;
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  async function add() {
    setSaving(true);
    setErr(null);
    try {
      await createCustomer({
        name: name.trim(),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
      });
      setName("");
      setPhone("");
      setAddress("");
      await refresh();
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to create customer"));
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this customer?")) return;
    try {
      await deleteCustomer(id);
      await refresh();
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to delete"));
    }
  }

  function openReminder(c: Customer) {
    setRemCustomerId(c.id);
    setRemCustomerName(c.name);
    setRemOpen(true);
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
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
        <TopBar title="Customers" />

        {err && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {err}
          </div>
        )}

        <Card title="Add customer" subtitle="Create a customer in your due book">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              className="rounded-lg border px-3 py-2 text-sm"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="rounded-lg border px-3 py-2 text-sm"
              placeholder="Phone (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <input
              className="rounded-lg border px-3 py-2 text-sm"
              placeholder="Address (optional)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <button
            disabled={saving || !name.trim()}
            onClick={add}
            className="mt-3 rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Add Customer"}
          </button>
        </Card>

        <Card title="Customer list" subtitle="Click a customer to view ledger">
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Name</th>
                  <th className="px-3 py-2 text-left font-semibold">Phone</th>
                  <th className="px-3 py-2 text-left font-semibold">Balance</th>
                  <th className="px-3 py-2 text-left font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {items.map((c) => {
                  const bal = c.balance;
                  const label = bal > 0 ? "Due" : bal < 0 ? "Advance" : "Clear";
                  const amountAbs = Math.abs(bal);

                  const cls =
                    bal > 0
                      ? "text-red-700 font-semibold"
                      : "text-green-700 font-semibold";

                  return (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 font-semibold">
                        <Link
                          className="hover:underline"
                          href={`/customers/${c.id}?name=${encodeURIComponent(c.name)}`}
                        >
                          {c.name}
                        </Link>
                      </td>

                      <td className="px-3 py-2 text-gray-700">{c.phone || "—"}</td>

                      <td className="px-3 py-2">
                        <span className="mr-2 text-xs text-gray-500">{label}</span>
                        <span className={cls}>
                          {amountAbs} ৳
                        </span>
                      </td>

                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => openReminder(c)}
                            className="rounded-lg bg-green-600 px-3 py-1 text-xs font-semibold text-white hover:bg-green-700"
                          >
                            Reminder
                          </button>

                          <button
                            onClick={() => remove(c.id)}
                            className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {items.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-3 py-10 text-center text-gray-600">
                      <div className="font-semibold">No customers yet</div>
                      <div className="mt-1 text-sm text-gray-500">
                        Add your first customer above to start tracking dues and payments.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <ReminderModal
          open={remOpen}
          customerId={remCustomerId}
          customerName={remCustomerName}
          onClose={() => setRemOpen(false)}
        />
      </div>
    </main>
  );
}