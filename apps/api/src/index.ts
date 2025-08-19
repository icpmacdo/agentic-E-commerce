import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import pino from 'pino';
import { env } from './config';
import { registerAuthRoutes } from './routes/auth';
import { registerUploadRoutes } from './routes/uploads';
import { registerIngestRoutes } from './routes/ingest';
import { registerMcpRoutes } from './routes/mcp';
import { registerAgentsRoutes } from './routes/agents';
import { registerDashboardRoutes } from './routes/dashboard';
import { registerVerifyRoutes } from './routes/verify';

const logger = pino({ level: env.LOG_LEVEL, transport: { target: 'pino-pretty' } });

export async function buildServer() {
  const app = Fastify({ logger });
  await app.register(cors, { origin: true, credentials: true });
  await app.register(helmet);
  await app.register(cookie, { secret: env.SESSION_SECRET, hook: 'onRequest' });
  await app.register(rateLimit, { max: 1000, timeWindow: '1 minute' });

  app.get('/health', async () => ({ ok: true }));

  await registerAuthRoutes(app);
  await registerUploadRoutes(app);
  await registerIngestRoutes(app);
  await registerMcpRoutes(app);
  await registerAgentsRoutes(app);
  await registerDashboardRoutes(app);
  await registerVerifyRoutes(app);

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildServer().then((app) => {
    app.listen({ port: env.PORT, host: '0.0.0.0' }).catch((err) => {
      app.log.error(err);
      process.exit(1);
    });
  });
}
