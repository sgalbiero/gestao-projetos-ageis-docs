import { z } from 'zod';

const configSchema = z
  .object({
    APP_ORIGIN: z.url(),
    API_PORT: z.coerce.number().int().min(1).max(65_535).default(3001),
    DATABASE_URL: z.string().min(1),
    SESSION_SECRET: z.string().min(32),
    LOGIN_HMAC_KEY: z.string().min(32),
  })
  .strict();

export interface AppConfig {
  appOrigin: string;
  apiPort: number;
  databaseUrl: string;
  sessionSecret: string;
  loginHmacKey: string;
}

export function readConfig(environment: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = configSchema.parse({
    APP_ORIGIN: environment.APP_ORIGIN,
    API_PORT: environment.API_PORT,
    DATABASE_URL: environment.DATABASE_URL,
    SESSION_SECRET: environment.SESSION_SECRET,
    LOGIN_HMAC_KEY: environment.LOGIN_HMAC_KEY,
  });

  return {
    appOrigin: parsed.APP_ORIGIN.replace(/\/$/, ''),
    apiPort: parsed.API_PORT,
    databaseUrl: parsed.DATABASE_URL,
    sessionSecret: parsed.SESSION_SECRET,
    loginHmacKey: parsed.LOGIN_HMAC_KEY,
  };
}
