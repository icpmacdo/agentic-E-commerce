import { pgTable, serial, text, timestamp, integer, varchar, numeric, boolean, uuid } from 'drizzle-orm/pg-core';

export const merchants = pgTable('merchants', {
  id: uuid('id').defaultRandom().primaryKey(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  name: text('name').notNull(),
  domain: text('domain').notNull(),
  verified: boolean('verified').default(false).notNull(),
});

export const domains = pgTable('domains', {
  id: uuid('id').defaultRandom().primaryKey(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  domain: text('domain').notNull(),
  verified: boolean('verified').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  title: text('title').notNull(),
  description: text('description'),
  handle: text('handle'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const variants = pgTable('variants', {
  id: text('id').primaryKey(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  productId: text('product_id').notNull().references(() => products.id),
  sku: varchar('sku', { length: 64 }).notNull(),
  title: text('title'),
  price: numeric('price', { precision: 12, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).default('USD').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const inventory = pgTable('inventory', {
  id: serial('id').primaryKey(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  variantId: text('variant_id').notNull().references(() => variants.id),
  sku: varchar('sku', { length: 64 }).notNull(),
  location: text('location').default('default').notNull(),
  quantity: integer('quantity').default(0).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  orderNumber: text('order_number').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  total: numeric('total', { precision: 12, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).default('USD').notNull(),
});

export const mcpKeys = pgTable('mcp_keys', {
  id: uuid('id').defaultRandom().primaryKey(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  key: text('key').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  lastRotatedAt: timestamp('last_rotated_at', { withTimezone: true }).defaultNow().notNull(),
  active: boolean('active').default(true).notNull(),
  rateLimitRps: integer('rate_limit_rps').default(5).notNull(),
});

export const uploads = pgTable('uploads', {
  id: uuid('id').defaultRandom().primaryKey(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  status: varchar('status', { length: 32 }).default('pending').notNull(),
  files: text('files').notNull(), // JSON list of S3 keys
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
});

export const analytics = pgTable('analytics', {
  id: serial('id').primaryKey(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  date: timestamp('date', { withTimezone: true }).defaultNow().notNull(),
  mcpCalls: integer('mcp_calls').default(0).notNull(),
  successfulLookups: integer('successful_lookups').default(0).notNull(),
  assistantTraffic: integer('assistant_traffic').default(0).notNull(),
  conversions: integer('conversions').default(0).notNull(),
  revenueImpact: numeric('revenue_impact', { precision: 12, scale: 2 }).default('0').notNull(),
});

export const recommendations = pgTable('recommendations', {
  id: uuid('id').defaultRandom().primaryKey(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  text: text('text').notNull(),
  metadata: text('metadata'),
});

