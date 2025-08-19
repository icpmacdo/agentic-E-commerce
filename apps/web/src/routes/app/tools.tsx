import { createResource, Show } from 'solid-js';
import { apiGet } from '../../lib/api';

export default function Tools() {
  const [info] = createResource(() => apiGet<{ baseUrl: string; key: string; rateLimitRps: number }>(`/mcp/credentials`));

  return (
    <main class="p-6 max-w-2xl mx-auto space-y-4">
      <h1 class="text-2xl font-semibold">MCP Tools</h1>
      <Show when={info()}>
        <div class="space-y-2">
          <div><span class="font-medium">Base URL:</span> {info()!.baseUrl}</div>
          <div><span class="font-medium">Rate limit:</span> {info()!.rateLimitRps} req/s</div>
          <div class="break-all"><span class="font-medium">Key:</span> {info()!.key}</div>
        </div>
      </Show>
      <section class="space-y-2">
        <h2 class="text-xl font-medium">Test calls</h2>
        <ul class="list-disc pl-5">
          <li>GET {info()?.baseUrl}/products.lookup?sku=SKU123</li>
          <li>GET {info()?.baseUrl}/inventory.availability?sku=SKU123</li>
          <li>GET {info()?.baseUrl}/shipping.eta?sku=SKU123&zip=94105</li>
          <li class="text-sm text-slate-500">Use header: x-mcp-key: {info()?.key}</li>
        </ul>
      </section>
    </main>
  );
}
