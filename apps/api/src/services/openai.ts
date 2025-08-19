import OpenAI from 'openai';
import { env } from '../config';

const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

export async function generateRecommendations(input: {
  merchantName: string;
  metrics: {
    mcpCalls: number;
    successfulLookups: number;
    assistantTraffic: number;
    conversions: number;
    revenueImpact: number;
  }[];
}) {
  const latest = input.metrics[0];
  const sys = `You analyze e-commerce agent usage and generate 3 concise, actionable recommendations with rationale and expected impact. Avoid fluff.`;
  const user = `Merchant: ${input.merchantName}\nLatest metrics: ${JSON.stringify(latest)}\nTrends (latest 7): ${JSON.stringify(input.metrics.slice(0, 7))}`;
  const resp = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: sys },
      { role: 'user', content: user }
    ],
    temperature: 0.3,
  });
  return resp.choices[0]?.message?.content ?? '';
}

