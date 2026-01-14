import 'reflect-metadata'
import { DataSource } from 'typeorm'
import { User } from '@/entities/User'
import { Movie } from '@/entities/Movie'
import { RefreshToken } from '@/entities/RefreshToken'
import path from 'path'

const isDev = process.env.NODE_ENV === 'development'
const isProd = process.env.NODE_ENV === 'production'

// Neon requires SSL in production + rejectUnauthorized for self-signed certs
const ssl = isProd ? { rejectUnauthorized: false } : undefined

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  synchronize: false,               // ← Always false (use migrations for safety)
  logging: isDev ? true : ['error'],

  // We run migrations manually in the deployment pipeline for better control
  migrationsRun: false,

  entities: [User, Movie, RefreshToken],

  // Reliable path resolution: works in dev (src/lib/db.ts -> src/migrations)
  // and in prod CLI if src is present.
  migrations: [path.join(__dirname, '..', 'migrations', '*.{js,ts}')],

  ssl: true,

  extra: {
    max: 10,                        // Suitable for Neon hobby tiers
  },
})

export async function initializeDatabase() {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize()
    console.log('✅ Database connected')
  }
}

