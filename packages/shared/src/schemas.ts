import { z } from 'zod';

export const productCsvSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional().default(''),
  handle: z.string().optional(),
});

export const variantCsvSchema = z.object({
  id: z.string(),
  product_id: z.string(),
  sku: z.string(),
  title: z.string().optional().default('Default'),
  price: z.coerce.number(),
  currency: z.string().default('USD'),
});

export const inventoryCsvSchema = z.object({
  variant_id: z.string(),
  sku: z.string(),
  quantity: z.coerce.number(),
  location: z.string().optional().default('default'),
});

export const orderCsvSchema = z.object({
  id: z.string(),
  order_number: z.string(),
  created_at: z.string(),
  total: z.coerce.number(),
  currency: z.string().default('USD'),
});

export const skuParamSchema = z.object({ sku: z.string().min(1) });
export const etaParamSchema = z.object({ sku: z.string(), zip: z.string() });

export const signedUrlRequestSchema = z.object({
  files: z.array(z.enum(['products.csv', 'variants.csv', 'inventory.csv', 'orders.csv']))
});

export const ingestCompleteSchema = z.object({
  uploadId: z.string(),
  files: z.array(z.object({ key: z.string(), type: z.string() }))
});

export const mcpKeyResponseSchema = z.object({
  baseUrl: z.string().url(),
  key: z.string(),
  rateLimitRps: z.number(),
});

export type ProductCsv = z.infer<typeof productCsvSchema>;
export type VariantCsv = z.infer<typeof variantCsvSchema>;
export type InventoryCsv = z.infer<typeof inventoryCsvSchema>;
export type OrderCsv = z.infer<typeof orderCsvSchema>;

