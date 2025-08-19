import { FastifyInstance } from 'fastify';
import { ingestCompleteSchema } from '@agentic/shared';
import { env } from '../config';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { parse } from 'csv-parse';
import { productCsvSchema, variantCsvSchema, inventoryCsvSchema, orderCsvSchema } from '@agentic/shared';
import { Readable } from 'stream';
import { createDb, schema } from '@agentic/db';

const s3 = new S3Client({ region: env.AWS_REGION });
const { db } = createDb(env.DATABASE_URL);

async function streamToString(stream: Readable): Promise<string> {
  const chunks: Buffer[] = [];
  return new Promise((resolve, reject) => {
    stream.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    stream.on('error', (err) => reject(err));
    stream.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
  });
}

export async function registerIngestRoutes(app: FastifyInstance) {
  app.post('/ingest/complete', async (req, reply) => {
    const parseBody = ingestCompleteSchema.safeParse(req.body);
    if (!parseBody.success) return reply.code(400).send(parseBody.error);

    // TODO: merchant scoping via session cookie
    const merchantId = (req.cookies as any).sid ?? '00000000-0000-0000-0000-000000000000';

    const indexByType: Record<string, string> = {};
    for (const f of parseBody.data.files) {
      indexByType[f.type] = f.key;
    }

    async function fetchCsv(key: string | undefined) {
      if (!key) return [] as any[];
      const obj = await s3.send(new GetObjectCommand({ Bucket: env.S3_BUCKET_UPLOADS, Key: key }));
      const text = await streamToString(obj.Body as Readable);
      return new Promise<any[]>((resolve, reject) => {
        const records: any[] = [];
        parse(text, { columns: true, skip_empty_lines: true })
          .on('readable', function (this: any) {
            let record;
            // eslint-disable-next-line no-cond-assign
            while ((record = this.read())) {
              records.push(record);
            }
          })
          .on('end', () => resolve(records))
          .on('error', reject);
      });
    }

    const [productsCsv, variantsCsv, inventoryCsv, ordersCsv] = await Promise.all([
      fetchCsv(indexByType['products.csv']),
      fetchCsv(indexByType['variants.csv']),
      fetchCsv(indexByType['inventory.csv']),
      fetchCsv(indexByType['orders.csv']),
    ]);

    // validate and insert
    for (const p of productsCsv) {
      const v = productCsvSchema.safeParse(p);
      if (v.success) {
        await db.insert(schema.products).values({
          id: v.data.id,
          merchantId,
          title: v.data.title,
          description: v.data.description,
          handle: v.data.handle,
        }).onConflictDoNothing();
      }
    }

    for (const v of variantsCsv) {
      const parsed = variantCsvSchema.safeParse(v);
      if (parsed.success) {
        await db.insert(schema.variants).values({
          id: parsed.data.id,
          merchantId,
          productId: parsed.data.product_id,
          sku: parsed.data.sku,
          title: parsed.data.title,
          price: parsed.data.price.toString(),
          currency: parsed.data.currency,
        }).onConflictDoNothing();
      }
    }

    for (const inv of inventoryCsv) {
      const parsed = inventoryCsvSchema.safeParse(inv);
      if (parsed.success) {
        const variantId = parsed.data.variant_id;
        await db.insert(schema.inventory).values({
          merchantId,
          variantId,
          sku: parsed.data.sku,
          location: parsed.data.location ?? 'default',
          quantity: parsed.data.quantity,
        });
      }
    }

    for (const o of ordersCsv) {
      const parsed = orderCsvSchema.safeParse(o);
      if (parsed.success) {
        await db.insert(schema.orders).values({
          id: parsed.data.id,
          merchantId,
          orderNumber: parsed.data.order_number,
          createdAt: new Date(parsed.data.created_at),
          total: parsed.data.total.toString(),
          currency: parsed.data.currency,
        }).onConflictDoNothing();
      }
    }

    return { ok: true };
  });
}

