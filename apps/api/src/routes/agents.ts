import { FastifyInstance } from 'fastify';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { env } from '../config';
import { buildAgentsMd } from '../services/agents';

const s3 = new S3Client({ region: env.AWS_REGION });

export async function registerAgentsRoutes(app: FastifyInstance) {
  app.get('/.well-known/agents/Agents.md', async (req, reply) => {
    const domain = (req.headers.host as string) || 'localhost';
    const md = buildAgentsMd({
      domain,
      merchantName: domain,
      baseUrl: `${env.PUBLIC_BASE_URL}/mcp`,
      rateLimitRps: 5,
    });
    reply.type('text/markdown');
    return md;
  });

  app.post('/agents/publish', async (req, reply) => {
    // Publishes Agents.md to S3 for CloudFront serve
    const domain = (req.body as any)?.domain || (req.headers.host as string) || 'localhost';
    const md = buildAgentsMd({
      domain,
      merchantName: domain,
      baseUrl: `${env.PUBLIC_BASE_URL}/mcp`,
      rateLimitRps: 5,
    });
    const key = `${domain}/.well-known/agents/Agents.md`;
    await s3.send(
      new PutObjectCommand({ Bucket: env.S3_BUCKET_AGENTS, Key: key, Body: md, ContentType: 'text/markdown; charset=utf-8', CacheControl: 'public, max-age=300' })
    );
    return { ok: true, key };
  });
}

