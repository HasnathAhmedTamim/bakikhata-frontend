import { API_BASE } from "@/lib/env";
import { getToken } from "@/lib/auth";
import type {
  AuthResponse,
  Customer,
  ArchivedCustomer,
  LedgerItem,
  DashboardSummary,
  ReminderResponse,
  StatementResponse,
  ReminderLog,
  CustomersPage,
} from "@/types/baki";

type ApiError = { error?: { message?: string } };
type BalanceResponse = { balance?: unknown };

async function parseJson(res: Response): Promise<unknown> {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

function errMsg(payload: unknown, fallback: string) {
  const p = payload as ApiError;
  return p?.error?.message || fallback;
}

function authHeaders(): Record<string, string> {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

// ---------- AUTH ----------
export async function registerUser(body: { name: string; phone: string; password: string }) {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Register failed"));
  return data as AuthResponse;
}

export async function loginUser(body: { phone: string; password: string }) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Login failed"));
  return data as AuthResponse;
}

// ---------- DASHBOARD ----------
export async function getSummary(): Promise<DashboardSummary> {
  const res = await fetch(`${API_BASE}/api/dashboard/summary`, {
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to load summary"));
  return data as DashboardSummary;
}

// ---------- CUSTOMERS ----------
export async function listCustomers(limit = 50, offset = 0): Promise<CustomersPage> {
  const res = await fetch(`${API_BASE}/api/customers?limit=${limit}&offset=${offset}`, {
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to load customers"));
  return data as CustomersPage;
}

export async function listArchivedCustomers(): Promise<ArchivedCustomer[]> {
  const res = await fetch(`${API_BASE}/api/customers/archived`, {
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to load archived customers"));
  return data as ArchivedCustomer[];
}

export async function restoreCustomer(id: number) {
  const res = await fetch(`${API_BASE}/api/customers/${id}/restore`, {
    method: "PUT",
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to restore customer"));
  return data;
}

export async function createCustomer(body: { name: string; phone?: string; address?: string }) {
  const res = await fetch(`${API_BASE}/api/customers`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(body),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to create customer"));
  return data; // unknown -> ok for success:OK message
}

export async function deleteCustomer(id: number) {
  const res = await fetch(`${API_BASE}/api/customers/${id}`, {
    method: "DELETE",
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to delete customer"));
  return data;
}

// ---------- LEDGER ----------
export async function addDue(customerId: number, body: { amount: number; note?: string }) {
  const res = await fetch(`${API_BASE}/api/customers/${customerId}/due`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(body),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to add due"));
  return data;
}

export async function addPayment(customerId: number, body: { amount: number; note?: string }) {
  const res = await fetch(`${API_BASE}/api/customers/${customerId}/payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(body),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to add payment"));
  return data;
}

export async function getLedger(customerId: number, limit = 50): Promise<LedgerItem[]> {
  const res = await fetch(`${API_BASE}/api/customers/${customerId}/ledger?limit=${limit}`, {
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to load ledger"));

  return Array.isArray(data) ? (data as LedgerItem[]) : [];
}

export async function getBalance(customerId: number): Promise<number> {
  const res = await fetch(`${API_BASE}/api/customers/${customerId}/balance`, {
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to load balance"));

  const obj = data as BalanceResponse;
  const b = obj?.balance;
  return typeof b === "number" ? b : Number(b ?? 0);
}

// ---------- REMINDER ----------
export async function getWhatsAppReminder(customerId: number): Promise<ReminderResponse> {
  const res = await fetch(`${API_BASE}/api/reminders/whatsapp?customer_id=${customerId}`, {
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to generate reminder"));
  return data as ReminderResponse;
}

export async function getReminderHistory(customerId: number): Promise<ReminderLog[]> {
  const res = await fetch(`${API_BASE}/api/customers/${customerId}/reminders/history`, {
    headers: { ...authHeaders() },
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to load reminder history"));
  return Array.isArray(data) ? (data as ReminderLog[]) : [];
}

// ---------- STATEMENT ----------
export async function getStatement(
  customerId: number,
  from: string,
  to: string,
): Promise<StatementResponse> {
  const res = await fetch(
    `${API_BASE}/api/customers/${customerId}/statement?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
    { headers: { ...authHeaders() } },
  );
  const data = await parseJson(res);
  if (!res.ok) throw new Error(errMsg(data, "Failed to load statement"));
  return data as StatementResponse;
}

// ---------- EXPORT ----------
export function exportCustomersURL() {
  return `${API_BASE}/api/export/customers.csv`;
}
export function exportLedgerURL(customerId: number) {
  return `${API_BASE}/api/export/ledger.csv?customer_id=${customerId}`;
}