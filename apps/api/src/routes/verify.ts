import { FastifyInstance } from 'fastify';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import jwt from 'jsonwebtoken';
import { env } from '../config';
import { createDb, schema } from '@agentic/db';
import { eq } from 'drizzle-orm';

const ses = new SESClient({ region: env.AWS_REGION });
const { db } = createDb(env.DATABASE_URL);

export async function registerVerifyRoutes(app: FastifyInstance) {
  app.post('/verify/send', async (req) => {
    const merchantId = (req.cookies as any).sid ?? '00000000-0000-0000-0000-000000000000';
    const domain = (req.body as any)?.domain as string;
    const adminEmail = `admin@${domain}`;
    const token = jwt.sign({ m: merchantId, d: domain }, env.SESSION_SECRET, { expiresIn: '2d' });
    const link = `${env.PUBLIC_BASE_URL}/verify/callback?token=${encodeURIComponent(token)}`;
    await ses.send(new SendEmailCommand({
      Destination: { ToAddresses: [adminEmail] },
      Message: {
        Subject: { Data: 'Verify your domain for Agents.md' },
        Body: { Text: { Data: `Click to verify: ${link}` } },
      },
      Source: `no-reply@${domain}`,
    }));
    return { ok: true };
  });

  app.get('/verify/callback', async (req, reply) => {
    const { token } = req.query as any;
    try {
      const { m, d } = jwt.verify(token, env.SESSION_SECRET) as any;
      // upsert domain and set verified
      const existing = await db.select().from(schema.domains).where(eq(schema.domains.domain, d));
      if (existing.length === 0) {
        await db.insert(schema.domains).values({ merchantId: m, domain: d, verified: true });
      } else {
        await db.update(schema.domains).set({ verified: true }).where(eq(schema.domains.domain, d));
      }
      // publish Agents.md via the publish route
      await app.inject({ method: 'POST', url: '/agents/publish', payload: { domain: d } });
      return reply.redirect('/app');
    } catch (e) {
      return reply.code(400).send({ error: 'invalid token' });
    }
  });
}

