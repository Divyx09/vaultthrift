export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/+$/, "");
const SESSION_KEY = "vaultthrift_session_id";
const ADMIN_KEY = "vaultthrift_admin_token";

export const getSessionId = () => (typeof window !== "undefined" ? window.localStorage.getItem(SESSION_KEY) : null);
export const setSessionId = (id: string) => { if (typeof window !== "undefined") window.localStorage.setItem(SESSION_KEY, id); };
export const getAdminToken = () => (typeof window !== "undefined" ? window.localStorage.getItem(ADMIN_KEY) : null);
export const setAdminToken = (t: string | null) => {
  if (typeof window === "undefined") return;
  if (t) window.localStorage.setItem(ADMIN_KEY, t);
  else window.localStorage.removeItem(ADMIN_KEY);
};
export const formatInr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export async function apiRequest<T>(path: string, opts: RequestInit & { useAdminAuth?: boolean } = {}): Promise<T> {
  const { useAdminAuth, headers, ...rest } = opts;
  const h = new Headers(headers);
  if (!h.has("Content-Type") && rest.body) h.set("Content-Type", "application/json");
  const sid = getSessionId();
  if (sid) h.set("x-session-id", sid);
  if (useAdminAuth) {
    const tk = getAdminToken();
    if (tk) h.set("Authorization", `Bearer ${tk}`);
  }
  const res = await fetch(`${API_BASE_URL}${path}`, { ...rest, headers: h, cache: "no-store" });
  const returned = res.headers.get("x-session-id");
  if (returned) setSessionId(returned);
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = (data as { error?: { message?: string } } | null)?.error?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}
