import { createSignal, For, Show } from 'solid-js';
import { apiPost } from '../../lib/api';

type SignedUrl = { name: string; key: string; url: string; contentType: string };

export default function Upload() {
  const [files, setFiles] = createSignal<File[]>([]);
  const [signed, setSigned] = createSignal<{ uploadId: string; urls: SignedUrl[] } | null>(null);
  const [status, setStatus] = createSignal<string>('');

  async function requestUrls() {
    const names = ['products.csv', 'variants.csv', 'inventory.csv', 'orders.csv'] as const;
    const res = await apiPost<{ uploadId: string; urls: SignedUrl[] }>(`/uploads/signed-urls`, { files: names });
    setSigned(res);
  }

  async function doUpload() {
    const s = signed();
    if (!s) return;
    setStatus('Uploading...');
    for (const u of s.urls) {
      const file = files().find((f) => f.name === u.name);
      if (!file) continue;
      await fetch(u.url, { method: 'PUT', headers: { 'Content-Type': 'text/csv' }, body: file });
    }
    setStatus('Processing...');
    await apiPost(`/ingest/complete`, { uploadId: s.uploadId, files: s.urls.map((u) => ({ key: u.key, type: u.name })) });
    setStatus('Done!');
  }

  return (
    <main class="p-6 max-w-2xl mx-auto space-y-4">
      <h1 class="text-2xl font-semibold">Upload CSVs</h1>
      <p class="text-slate-600">Upload products.csv, variants.csv, inventory.csv, and orders.csv.</p>

      <input type="file" multiple accept=".csv" onChange={(e) => setFiles(Array.from(e.currentTarget.files ?? []))} />

      <div class="flex gap-2">
        <button class="px-3 py-2 border rounded" onClick={requestUrls}>Get signed URLs</button>
        <button class="px-3 py-2 border rounded" onClick={doUpload} disabled={!signed()}>Upload & Ingest</button>
      </div>

      <Show when={status()}>
        <div>{status()}</div>
      </Show>

      <Show when={signed()}>
        <div class="text-sm text-slate-500">Upload ID: {signed()!.uploadId}</div>
        <ul>
          <For each={signed()!.urls}>{(u) => <li>{u.name} → {u.key}</li>}</For>
        </ul>
      </Show>
    </main>
  );
}

