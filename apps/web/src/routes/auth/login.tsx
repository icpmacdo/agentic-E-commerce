import type { APIEvent } from 'solid-start/api';

export async function GET({ request }: APIEvent) {
  const apiBase = (import.meta as any).env?.VITE_API_BASE_URL ?? '';
  return new Response(null, { status: 307, headers: { Location: `${apiBase}/auth/login` } });
}

export default function Login() {
  return null;
}

