import { FastifyInstance } from 'fastify';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config';
import { randomUUID } from 'crypto';
import { signedUrlRequestSchema } from '@agentic/shared';

const s3 = new S3Client({ region: env.AWS_REGION });

export async function registerUploadRoutes(app: FastifyInstance) {
  app.post('/uploads/signed-urls', async (req, reply) => {
    const parse = signedUrlRequestSchema.safeParse(req.body);
    if (!parse.success) return reply.code(400).send(parse.error);
    const uploadId = randomUUID();

    const urls = await Promise.all(
      parse.data.files.map(async (name) => {
        const key = `${uploadId}/${name}`;
        const cmd = new PutObjectCommand({ Bucket: env.S3_BUCKET_UPLOADS, Key: key, ContentType: 'text/csv' });
        const url = await getSignedUrl(s3, cmd, { expiresIn: 60 * 10 });
        return { name, key, url, contentType: 'text/csv' };
      })
    );

    return { uploadId, urls };
  });
}

