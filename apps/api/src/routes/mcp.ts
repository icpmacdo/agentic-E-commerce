import { FastifyInstance } from 'fastify';
import { createDb, schema } from '@agentic/db';
import { env } from '../config';
import { and, eq } from 'drizzle-orm';
import { skuParamSchema, etaParamSchema } from '@agentic/shared';

const { db } = createDb(env.DATABASE_URL);

async function getMerchantId(req: any) {
  return req.cookies?.sid ?? '00000000-0000-0000-0000-000000000000';
}

export async function registerMcpRoutes(app: FastifyInstance) {
  // Simple header-based key check
  app.addHook('onRequest', async (req, reply) => {
    if (req.url.startsWith('/mcp/')) {
      const key = req.headers['x-mcp-key'];
      if (!key) return reply.code(401).send({ error: 'missing x-mcp-key' });
      // TODO: verify key for merchant
    }
  });

  app.get('/mcp/products.lookup', async (req, reply) => {
    const q = skuParamSchema.safeParse(req.query);
    if (!q.success) return reply.code(400).send(q.error);
    const merchantId = await getMerchantId(req);
    const rows = await db
      .select({ sku: schema.variants.sku, title: schema.products.title, price: schema.variants.price, currency: schema.variants.currency })
      .from(schema.variants)
      .innerJoin(schema.products, eq(schema.products.id, schema.variants.productId))
      .where(and(eq(schema.variants.merchantId, merchantId), eq(schema.variants.sku, q.data.sku)))
      .limit(1);
    if (!rows.length) return { found: false };
    const inv = await db
      .select({ qty: schema.inventory.quantity })
      .from(schema.inventory)
      .where(and(eq(schema.inventory.merchantId, merchantId), eq(schema.inventory.sku, q.data.sku)));
    const available = inv.reduce((s, r) => s + (r.qty ?? 0), 0);
    return { found: true, sku: rows[0].sku, title: rows[0].title, price: Number(rows[0].price), currency: rows[0].currency, available };
  });

  app.get('/mcp/inventory.availability', async (req, reply) => {
    const q = skuParamSchema.safeParse(req.query);
    if (!q.success) return reply.code(400).send(q.error);
    const merchantId = await getMerchantId(req);
    const rows = await db
      .select({ location: schema.inventory.location, qty: schema.inventory.quantity })
      .from(schema.inventory)
      .where(and(eq(schema.inventory.merchantId, merchantId), eq(schema.inventory.sku, q.data.sku)));
    const available = rows.reduce((s, r) => s + (r.qty ?? 0), 0);
    return { sku: q.data.sku, available, locations: rows.map((r) => ({ location: r.location ?? 'default', quantity: r.qty ?? 0 })) };
  });

  app.get('/mcp/shipping.eta', async (req, reply) => {
    const q = etaParamSchema.safeParse(req.query);
    if (!q.success) return reply.code(400).send(q.error);
    // Placeholder ETA: 2-5 days based on zip prefix hash.
    const hash = q.data.zip.split('').reduce((h, c) => h + c.charCodeAt(0), 0);
    const etaDays = 2 + (hash % 4);
    return { sku: q.data.sku, zip: q.data.zip, etaDays, carrier: 'Ground' };
  });

  app.get('/mcp/info', async (req) => {
    // Returns base URL and rate limit metadata (for dashboard)
    return { baseUrl: `${env.PUBLIC_BASE_URL}/mcp`, rateLimitRps: 5 };
  });

  app.get('/mcp/credentials', async (req) => {
    const merchantId = await getMerchantId(req);
    const baseUrl = `${env.PUBLIC_BASE_URL}/mcp`;
    // naive: ensure at least one key
    const keys = await db.select().from(schema.mcpKeys).where(eq(schema.mcpKeys.merchantId, merchantId));
    let key = keys[0]?.key;
    if (!key) {
      const { randomUUID } = await import('crypto');
      key = randomUUID().replace(/-/g, '') + randomUUID().replace(/-/g, '');
      await db.insert(schema.mcpKeys).values({ merchantId, key, rateLimitRps: 5 });
    }
    return { baseUrl, key, rateLimitRps: 5 };
  });
}
