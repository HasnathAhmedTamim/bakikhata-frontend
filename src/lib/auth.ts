const KEY = "bakikhata_token";

function hasWindow() {
  return typeof window !== "undefined";
}

export function setToken(token: string) {
  if (!hasWindow()) return;
  window.localStorage.setItem(KEY, token);
}

export function getToken(): string | null {
  if (!hasWindow()) return null;
  return window.localStorage.getItem(KEY);
}

export function clearToken() {
  if (!hasWindow()) return;
  window.localStorage.removeItem(KEY);
}