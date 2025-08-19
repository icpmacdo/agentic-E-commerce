import { createDb, schema } from '@agentic/db';
import { env } from '../config';
import { buildAgentsMd } from '../services/agents';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

const { db } = createDb(env.DATABASE_URL);
const s3 = new S3Client({ region: env.AWS_REGION });

// Scheduled job stub: refresh inventory/pricing from latest uploads, update Agents.md, rotate keys
export async function runScheduledSync() {
  const merchants = await db.select().from(schema.merchants).limit(1000);
  for (const m of merchants) {
    // TODO: refresh inventory/prices from feeds or connectors

    // Update Agents.md
    const md = buildAgentsMd({
      domain: m.domain,
      merchantName: m.name,
      baseUrl: `${env.PUBLIC_BASE_URL}/mcp`,
      rateLimitRps: 5,
    });
    const key = `${m.domain}/.well-known/agents/Agents.md`;
    await s3.send(
      new PutObjectCommand({ Bucket: env.S3_BUCKET_AGENTS, Key: key, Body: md, ContentType: 'text/markdown; charset=utf-8', CacheControl: 'public, max-age=300' })
    );

    // Rotate keys (placeholder: ensure one active key exists)
    const keys = await db.select().from(schema.mcpKeys).where(eq(schema.mcpKeys.merchantId, m.id));
    if (keys.length === 0) {
      const newKey = randomUUID().replace(/-/g, '') + randomUUID().replace(/-/g, '');
      await db.insert(schema.mcpKeys).values({ merchantId: m.id, key: newKey, rateLimitRps: 5 });
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runScheduledSync().then(() => {
    // eslint-disable-next-line no-console
    console.log('Sync complete');
    process.exit(0);
  });
}
