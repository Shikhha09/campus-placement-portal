const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:5000/api";

export async function apiRequest(path, { method = "GET", token, body, isForm = false } = {}) {
  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(isForm ? {} : { "Content-Type": "application/json" }),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  if (res.headers.get("content-type")?.includes("text/csv")) return res;

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export function getApiBase() {
  return API_BASE;
}
