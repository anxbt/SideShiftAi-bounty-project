import { config } from 'dotenv';
import { z } from 'zod';

config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  SIDESHIFT_API_KEY: z.string().min(1, 'SIDESHIFT_API_KEY is required'),
  SIDESHIFT_AFFILIATE_ID: z.string().min(1, 'SIDESHIFT_AFFILIATE_ID is required'),
  SIDESHIFT_API_URL: z.string().url().default('https://api.sideshift.ai'),
  ONEINCH_API_KEY: z.string().optional(),
  ZEROEX_API_KEY: z.string().min(1, 'ZEROEX_API_KEY is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required')
});

const env = envSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.PORT,
  SIDESHIFT_API_KEY: process.env.SIDESHIFT_API_KEY,
  SIDESHIFT_AFFILIATE_ID: process.env.SIDESHIFT_AFFILIATE_ID,
  SIDESHIFT_API_URL: process.env.SIDESHIFT_API_URL,
  ONEINCH_API_KEY: process.env.ONEINCH_API_KEY,
  ZEROEX_API_KEY: process.env.ZEROEX_API_KEY,
  JWT_SECRET: process.env.JWT_SECRET,
  DATABASE_URL: process.env.DATABASE_URL
});

export default env;
