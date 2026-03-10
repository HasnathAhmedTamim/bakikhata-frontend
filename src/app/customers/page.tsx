"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { useRequireAuth } from "@/hooks/useRequireAuth";
import {
  createCustomer,
  deleteCustomer,
  listCustomers,
  listArchivedCustomers,
  restoreCustomer,
} from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { TopBar } from "@/components/TopBar";
import { Card } from "@/components/Card";
import { ReminderModal } from "@/components/ReminderModal";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Toasts, useToasts } from "@/components/Toast";
import type { Customer, ArchivedCustomer, CustomersPage } from "@/types/baki";

const PAGE_SIZE = 50;

export default function CustomersPage() {
  const { ready } = useRequireAuth();
  const { toasts, push: pushToast, dismiss: dismissToast } = useToasts();

  const [page, setPage] = useState<CustomersPage | null>(null);
  const [offset, setOffset] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  // Search / sort / filter controls
  const [search, setSearch] = useState("");
  const [sortHighest, setSortHighest] = useState(false);
  const [dueOnly, setDueOnly] = useState(false);

  // Add customer form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  // Reminder modal
  const [remOpen, setRemOpen] = useState(false);
  const [remCustomerId, setRemCustomerId] = useState<number | null>(null);
  const [remCustomerName, setRemCustomerName] = useState("");

  // Confirm archive modal
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // Archived section
  const [archived, setArchived] = useState<ArchivedCustomer[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [archivedLoading, setArchivedLoading] = useState(false);

  async function refresh() {
    setErr(null);
    try {
      const data = await listCustomers(PAGE_SIZE, offset);
      setPage(data);
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to load customers"));
    }
  }

  async function refreshArchived() {
    setArchivedLoading(true);
    try {
      const data = await listArchivedCustomers();
      setArchived(data);
    } catch {
      // silently fail
    } finally {
      setArchivedLoading(false);
    }
  }

  useEffect(() => {
    if (ready !== true) return;
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, offset]);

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
      pushToast("Customer added");
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to create customer"));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (confirmDeleteId === null) return;
    try {
      await deleteCustomer(confirmDeleteId);
      setConfirmDeleteId(null);
      await refresh();
      pushToast("Customer archived");
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to archive customer"));
      setConfirmDeleteId(null);
    }
  }

  async function restore(id: number) {
    try {
      await restoreCustomer(id);
      await Promise.all([refresh(), refreshArchived()]);
      pushToast("Customer restored");
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Failed to restore customer"));
    }
  }

  function openReminder(c: Customer) {
    setRemCustomerId(c.id);
    setRemCustomerName(c.name);
    setRemOpen(true);
  }

  const items = page?.items ?? [];
  const total = page?.total ?? 0;

  const displayedItems = useMemo(() => {
    let result = [...items];
    if (dueOnly) result = result.filter((c) => c.balance > 0);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.phone ?? "").toLowerCase().includes(q),
      );
    }
    if (sortHighest) result.sort((a, b) => b.balance - a.balance);
    return result;
  }, [items, search, dueOnly, sortHighest]);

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

  const totalPages = total > 0 ? Math.ceil(total / PAGE_SIZE) : 1;
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;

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
          {/* Search / Sort / Filter */}
          <div className="mb-4 flex flex-wrap gap-3 items-center">
            <input
              className="rounded-lg border px-3 py-2 text-sm flex-1 min-w-[180px]"
              placeholder="Search by name or phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              onClick={() => setSortHighest((v) => !v)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ring-1 ${
                sortHighest
                  ? "bg-black text-white ring-black"
                  : "bg-white text-gray-700 ring-gray-200 hover:bg-gray-50"
              }`}
            >
              Highest Due First
            </button>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dueOnly}
                onChange={(e) => setDueOnly(e.target.checked)}
                className="rounded"
              />
              Due &gt; 0 only
            </label>
          </div>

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
                {displayedItems.map((c) => {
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
                        <span className={cls}>{amountAbs} ৳</span>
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
                            onClick={() => setConfirmDeleteId(c.id)}
                            className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
                          >
                            Archive
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {displayedItems.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-3 py-10 text-center text-gray-600">
                      <div className="font-semibold">
                        {items.length === 0 ? "No customers yet" : "No matches found"}
                      </div>
                      {items.length === 0 && (
                        <div className="mt-1 text-sm text-gray-500">
                          Add your first customer above to start tracking dues and payments.
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {total > PAGE_SIZE && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-gray-600">
                Showing {offset + 1}–{Math.min(offset + PAGE_SIZE, total)} of {total}
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={offset === 0}
                  onClick={() => setOffset((v) => Math.max(0, v - PAGE_SIZE))}
                  className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-gray-500">
                  {currentPage} / {totalPages}
                </span>
                <button
                  disabled={offset + PAGE_SIZE >= total}
                  onClick={() => setOffset((v) => v + PAGE_SIZE)}
                  className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </Card>

        {/* Archived Customers */}
        <Card title="Archived Customers" subtitle="Soft-deleted customers — data is preserved">
          <button
            onClick={() => {
              const next = !showArchived;
              setShowArchived(next);
              if (next && archived.length === 0) refreshArchived();
            }}
            className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
          >
            {showArchived ? "Hide archived" : "Show archived"}
          </button>

          {showArchived && (
            <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200 bg-white">
              {archivedLoading ? (
                <div className="px-4 py-8 text-center text-sm text-gray-500">Loading…</div>
              ) : (
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-gray-700">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold">Name</th>
                      <th className="px-3 py-2 text-left font-semibold">Phone</th>
                      <th className="px-3 py-2 text-left font-semibold">Archived</th>
                      <th className="px-3 py-2 text-left font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {archived.map((c) => (
                      <tr key={c.id} className="bg-gray-50">
                        <td className="px-3 py-2 font-semibold text-gray-500">{c.name}</td>
                        <td className="px-3 py-2 text-gray-400">{c.phone || "—"}</td>
                        <td className="px-3 py-2 text-gray-400 text-xs">
                          {new Date(c.deleted_at).toLocaleDateString()}
                        </td>
                        <td className="px-3 py-2">
                          <button
                            onClick={() => restore(c.id)}
                            className="rounded-lg bg-black px-3 py-1 text-xs font-semibold text-white hover:bg-gray-900"
                          >
                            Restore
                          </button>
                        </td>
                      </tr>
                    ))}

                    {archived.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-3 py-8 text-center text-sm text-gray-500">
                          No archived customers.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </Card>

        <ReminderModal
          open={remOpen}
          customerId={remCustomerId}
          customerName={remCustomerName}
          onClose={() => setRemOpen(false)}
        />

        <ConfirmModal
          open={confirmDeleteId !== null}
          message="Archive this customer? Their ledger is preserved and you can restore them later."
          confirmLabel="Archive"
          danger
          onConfirm={confirmDelete}
          onCancel={() => setConfirmDeleteId(null)}
        />

        <Toasts toasts={toasts} onDismiss={dismissToast} />
      </div>
    </main>
  );
}
