import { createQuery } from '@tanstack/solid-query';
import { apiGet } from '../../lib/api';
import { A } from 'solid-start';

export default function Dashboard() {
  const metrics = createQuery(() => ({
    queryKey: ['metrics'],
    queryFn: () => apiGet<{ metrics: any[] }>('/dashboard/metrics'),
  }));

  const recs = createQuery(() => ({
    queryKey: ['recs'],
    queryFn: () => apiGet<{ recommendations: any[] }>('/dashboard/recommendations'),
  }));

  return (
    <main class="p-6 max-w-4xl mx-auto space-y-6">
      <h1 class="text-2xl font-semibold">Dashboard</h1>
      <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Stat label="MCP calls" value={metrics.data?.metrics?.[0]?.mcpCalls ?? 0} />
        <Stat label="Successful lookups" value={metrics.data?.metrics?.[0]?.successfulLookups ?? 0} />
        <Stat label="Assistant traffic" value={metrics.data?.metrics?.[0]?.assistantTraffic ?? 0} />
        <Stat label="Conversions" value={metrics.data?.metrics?.[0]?.conversions ?? 0} />
        <Stat label="Revenue impact" value={`$${metrics.data?.metrics?.[0]?.revenueImpact ?? 0}`} />
      </div>

      <div class="flex gap-3">
        <A href="/app/upload" class="px-3 py-2 border rounded">Upload CSVs</A>
        <A href="/app/tools" class="px-3 py-2 border rounded">MCP Tools</A>
      </div>

      <section>
        <h2 class="text-xl font-medium mb-2">Recent recommendations</h2>
        <ul class="space-y-2">
          {(recs.data?.recommendations ?? []).map((r) => (
            <li class="p-3 border rounded">{r.text}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function Stat(props: { label: string; value: any }) {
  return (
    <div class="p-4 border rounded">
      <div class="text-sm text-slate-500">{props.label}</div>
      <div class="text-2xl font-semibold">{props.value}</div>
    </div>
  );
}

