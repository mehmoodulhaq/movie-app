// src/lib/db.ts (or wherever you keep it)
import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import path from 'path';

import { User } from '@/entities/User';
import { Movie } from '@/entities/Movie';
import { RefreshToken } from '@/entities/RefreshToken';

const isProduction = process.env.NODE_ENV === 'production';
const isDevelopment = process.env.NODE_ENV === 'development';
console.log(process.env.NODE_ENV)
// ────────────────────────────────────────────────
// Construct DATABASE_URL from individual credentials
// This ensures we have full control over the connection string with SSL params
// ────────────────────────────────────────────────

const baseOptions: DataSourceOptions = {
  type: 'postgres',
  synchronize: false,               // Critical: never true in prod
  logging: isDevelopment ? 'all' : ['error', 'schema', 'migration'],
  // Use explicit entities for both dev and prod to ensure compatibility with Webpack/Turbopack bundling
  entities: [User, Movie, RefreshToken],
  migrations: [path.join(__dirname, '..', 'migrations', '*.{ts,js}')],
  migrationsRun: false,             // Run manually or via pipeline

  // Pool tuning for Neon (pooled endpoint + hobby/free tier limits)
  extra: {
    max: isProduction ? 8 : 12,                    // conservative
    connectionTimeoutMillis: 10000,                // Neon cold starts ~3–8s
    idleTimeoutMillis: 30000,
    query_timeout: 15000,                          // prevent long hangs
  },
};

// Neon SSL handling (required in prod)
const sslOptions = isProduction
  ? { rejectUnauthorized: false }   // Neon uses self-signed certs
  : undefined;

// Lazy initialization - only create DataSource when credentials are available
function createDataSource(): DataSource {
  const host = process.env.DB_HOST;
  const port = process.env.DB_PORT || '5432';
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME;

  // Check if we have all required credentials
  if (!host || !user || !password || !database) {
    // During build time, credentials might not be available
    // Return a dummy DataSource that will fail if actually used
    console.warn('Database credentials not available - creating placeholder DataSource');
    return new DataSource({
      ...baseOptions,
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'placeholder',
      password: 'placeholder',
      database: 'placeholder',
    } as DataSourceOptions);
  }

  // Construct the URL with SSL parameters for Neon
  const databaseUrl = `postgresql://${user}:${password}@${host}:${port}/${database}?sslmode=require&channel_binding=require`;

  console.log('Database connection info:', {
    host,
    port,
    database,
    user,
    nodeEnv: process.env.NODE_ENV,
  });

  return new DataSource({
    ...baseOptions,
    url: databaseUrl,
    ssl: sslOptions,
  } as DataSourceOptions);
}

export const AppDataSource = createDataSource();

let isConnecting = false;

export async function initializeDatabase(): Promise<void> {
  if (AppDataSource.isInitialized) {
    return;
  }

  if (isConnecting) {
    // Prevent multiple simultaneous init calls (common in Next.js serverless)
    console.log('Database init already in progress, waiting...');
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (AppDataSource.isInitialized) return;
  }

  isConnecting = true;
  console.log('Initializing Neon Postgres connection...');

  try {
    console.log('→ Initializing database connection with constructed URL from credentials');

    await AppDataSource.initialize();
    console.log('Database connection established');

    // Optional: quick validation query right after init
    await AppDataSource.query('SELECT 1');
    console.log('Validation query SELECT 1 succeeded');
  } catch (err: any) {
    console.error('Database initialization failed:', err.message);
    if (err.stack) console.error(err.stack.split('\n').slice(0, 5).join('\n'));
    throw err;
  } finally {
    isConnecting = false;
  }
}