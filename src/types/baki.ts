export type AuthResponse = { token: string };

export type Customer = {
  id: number;
  name: string;
  phone?: string;
  address?: string;
  created_at: string;
  balance: number;
};

export type LedgerItem = {
  id: number;
  type: "DUE" | "PAYMENT";
  amount: number;
  note?: string;
  created_at: string;
};

export type DashboardSummary = {
  total_due: number;
  paid_this_month: number;
  customers: number;
};

export type ReminderResponse = {
  customer_id: number;
  customer_name: string;
  phone: string;
  balance: number;
  message: string;
  wa_number: string;
  wa_link: string;
};