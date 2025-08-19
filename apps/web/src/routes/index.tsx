import { A } from 'solid-start';

export default function Home() {
  return (
    <main class="min-h-screen flex flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 class="text-4xl font-bold">Agentic analytics and MCP wrapper for merchants</h1>
      <p class="max-w-2xl text-slate-600 dark:text-slate-300">
        Upload your catalog and orders, get read-only MCP tools, and auto-publish Agents.md so assistants can understand your products and availability.
      </p>
      <div class="flex gap-3">
        <A href="/auth/login" class="px-4 py-2 rounded bg-blue-600 text-white">Create account</A>
        <A href="/app" class="px-4 py-2 rounded border">Go to app</A>
      </div>
    </main>
  );
}

