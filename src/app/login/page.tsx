"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { loginUser, registerUser } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { getErrorMessage } from "@/lib/errors";
import { Card } from "@/components/Card";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const canSubmit =
    mode === "login"
      ? phone.trim().length > 0 && password.trim().length > 0
      : name.trim().length > 0 && phone.trim().length > 0 && password.trim().length > 0;

  async function submit() {
    if (!canSubmit) return;

    setErr(null);
    setLoading(true);
    try {
      const res =
        mode === "login"
          ? await loginUser({ phone: phone.trim(), password })
          : await registerUser({ name: name.trim(), phone: phone.trim(), password });

      setToken(res.token);
      router.replace("/dashboard");
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "Auth failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-md px-4 py-12 space-y-6">
        {/* Branding */}
        <div className="text-center space-y-1">
          <div className="text-3xl font-extrabold tracking-tight">BakiKhata+</div>
          <div className="text-sm text-gray-600">Smart Due Ledger for small shops</div>
        </div>

        <Card
          title={mode === "login" ? "Login" : "Create account"}
          subtitle="Use phone + password."
        >
          <div className="space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ring-1 ${
                  mode === "login"
                    ? "bg-black text-white ring-black"
                    : "bg-white text-gray-700 ring-gray-200 hover:bg-gray-50"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ring-1 ${
                  mode === "register"
                    ? "bg-black text-white ring-black"
                    : "bg-white text-gray-700 ring-gray-200 hover:bg-gray-50"
                }`}
              >
                Register
              </button>
            </div>

            {mode === "register" && (
              <div>
                <label className="text-sm font-medium" htmlFor="name">
                  Name
                </label>
                <input
                  id="name"
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Shop owner name"
                  autoComplete="name"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-medium" htmlFor="phone">
                Phone
              </label>
              <input
                id="phone"
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                inputMode="tel"
                autoComplete="tel"
              />
            </div>

            <div>
              <label className="text-sm font-medium" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
            </div>

            <button
              type="button"
              onClick={submit}
              disabled={loading || !canSubmit}
              className="w-full rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900 disabled:opacity-60"
            >
              {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
            </button>

            {err && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {err}
              </div>
            )}
          </div>
        </Card>

        <p className="text-center text-xs text-gray-500">
          Tip: Use the same phone + password you used on the backend.
        </p>
      </div>
    </main>
  );
}