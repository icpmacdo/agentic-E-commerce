export function apiBase() {
  return (import.meta as any).env?.VITE_API_BASE_URL ?? '';
}

export async function apiGet<T>(path: string): Promise<T> {
  const base = apiBase();
  const res = await fetch(`${base}${path}`, { credentials: 'include' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function apiPost<T>(path: string, body?: any): Promise<T> {
  const base = apiBase();
  const res = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

