import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  LOG_LEVEL: z.string().default('info'),
  PUBLIC_BASE_URL: z.string().url(),

  AUTH_PROVIDER: z.enum(['cognito', 'clerk']).default('cognito'),
  SESSION_SECRET: z.string().min(16),

  AWS_REGION: z.string().default('us-east-1'),
  S3_BUCKET_AGENTS: z.string(),
  S3_BUCKET_UPLOADS: z.string(),

  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string(),

  OPENAI_API_KEY: z.string(),
});

export type Env = z.infer<typeof envSchema>;

export const env: Env = envSchema.parse(process.env);

