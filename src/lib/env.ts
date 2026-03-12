/**
 * Environment Variable Validation with Zod
 * 
 * This module validates all environment variables at application startup.
 * If any required variable is missing or invalid, the application will fail fast.
 * 
 * Usage: Import this module at the top of your entry point (e.g., layout.tsx)
 * to ensure validation runs before the app starts.
 */

import { z } from "zod";

// Define the schema for environment variables
const envSchema = z.object({
  // Application
  NEXT_PUBLIC_APP_NAME: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url(),

  // Midtrans Payment Gateway
  MIDTRANS_SERVER_KEY: z.string().min(1),
  MIDTRANS_CLIENT_KEY: z.string().min(1),
  MIDTRANS_IS_PRODUCTION: z
    .string()
    .transform((val) => val.toLowerCase() === "true")
    .pipe(z.boolean())
    .default(false),
  MIDTRANS_MERCHANT_ID: z.string().min(1),

  // DOKU Payment Gateway
  DOKU_CLIENT_ID: z.string().min(1),
  DOKU_CLIENT_SECRET: z.string().min(1),
  DOKU_BASE_URL: z.string().url(),
  DOKU_IS_PRODUCTION: z
    .string()
    .transform((val) => val.toLowerCase() === "true")
    .pipe(z.boolean())
    .default(false),

  // Authentication
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("30d"),

  // Session
  SESSION_COOKIE_NAME: z.string().default("pos_session"),
  SESSION_MAX_AGE: z.string().transform(Number).pipe(z.number()).default(604800),

  // Feature Flags
  NEXT_PUBLIC_ENABLE_MIDTRANS: z
    .string()
    .transform((val) => val.toLowerCase() === "true")
    .pipe(z.boolean())
    .default(true),
  NEXT_PUBLIC_ENABLE_DOKU: z
    .string()
    .transform((val) => val.toLowerCase() === "true")
    .pipe(z.boolean())
    .default(true),
  NEXT_PUBLIC_ENABLE_OFFLINE_MODE: z
    .string()
    .transform((val) => val.toLowerCase() === "true")
    .pipe(z.boolean())
    .default(false),

  // Logging
  NEXT_PUBLIC_LOG_LEVEL: z
    .enum(["debug", "info", "warn", "error"])
    .default("debug"),
  NEXT_PUBLIC_ANALYTICS_ID: z.string().optional(),
});

// Type inference from schema
export type Env = z.infer<typeof envSchema>;

// Validate environment variables
const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("❌ Invalid environment variables:");
  console.error("");

  // Show all received env vars for debugging
  console.error("Received env vars:", Object.keys(process.env).filter(k => 
    k.includes('MIDTRANS') || k.includes('DOKU') || k.includes('JWT') || k.includes('NEXT_PUBLIC')
  ).reduce((acc, key) => {
    acc[key] = process.env[key] ? '✓ Set' : '✗ Empty';
    return acc;
  }, {} as Record<string, string>));

  const formattedErrors = result.error.flatten();
  console.error("Field errors:", JSON.stringify(formattedErrors.fieldErrors, null, 2));
  console.error("Form errors:", formattedErrors.formErrors);

  console.error("");
  console.error("📝 Please check your .env.local file and ensure all required variables are set.");
  console.error("   Copy .env.example to .env.local and fill in the values.");
  console.error("");

  throw new Error("Environment validation failed");
}

// Export validated environment
export const env = result.data;

// Export individual variables for convenience
export const config = {
  // Application
  appName: env.NEXT_PUBLIC_APP_NAME,
  appUrl: env.NEXT_PUBLIC_APP_URL,

  // Midtrans
  midtrans: {
    serverKey: env.MIDTRANS_SERVER_KEY,
    clientKey: env.MIDTRANS_CLIENT_KEY,
    isProduction: env.MIDTRANS_IS_PRODUCTION,
    merchantId: env.MIDTRANS_MERCHANT_ID,
  },

  // DOKU
  doku: {
    clientId: env.DOKU_CLIENT_ID,
    clientSecret: env.DOKU_CLIENT_SECRET,
    baseUrl: env.DOKU_BASE_URL,
    isProduction: env.DOKU_IS_PRODUCTION,
  },

  // Authentication
  auth: {
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN,
    jwtRefreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
    sessionCookieName: env.SESSION_COOKIE_NAME,
    sessionMaxAge: env.SESSION_MAX_AGE,
  },

  // Feature Flags
  features: {
    enableMidtrans: env.NEXT_PUBLIC_ENABLE_MIDTRANS,
    enableDoku: env.NEXT_PUBLIC_ENABLE_DOKU,
    enableOfflineMode: env.NEXT_PUBLIC_ENABLE_OFFLINE_MODE,
  },

  // Logging
  logLevel: env.NEXT_PUBLIC_LOG_LEVEL as "debug" | "info" | "warn" | "error",
  analyticsId: env.NEXT_PUBLIC_ANALYTICS_ID,
};
