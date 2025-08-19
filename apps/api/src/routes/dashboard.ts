import { FastifyInstance } from 'fastify';
import { createDb, schema } from '@agentic/db';
import { env } from '../config';
import { desc, eq } from 'drizzle-orm';

const { db } = createDb(env.DATABASE_URL);

export async function registerDashboardRoutes(app: FastifyInstance) {
  app.get('/dashboard/metrics', async (req) => {
    const merchantId = (req.cookies as any).sid ?? '00000000-0000-0000-0000-000000000000';
    const metrics = await db
      .select()
      .from(schema.analytics)
      .where(eq(schema.analytics.merchantId, merchantId))
      .orderBy(desc(schema.analytics.date))
      .limit(30);
    return { metrics };
  });

  app.get('/dashboard/recommendations', async (req) => {
    const merchantId = (req.cookies as any).sid ?? '00000000-0000-0000-0000-000000000000';
    const recs = await db
      .select()
      .from(schema.recommendations)
      .where(eq(schema.recommendations.merchantId, merchantId))
      .orderBy(desc(schema.recommendations.createdAt))
      .limit(20);
    return { recommendations: recs };
  });
}

