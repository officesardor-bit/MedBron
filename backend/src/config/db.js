import pg from 'pg'

const { Pool } = pg

const connectionString = process.env.DATABASE_URL?.trim()
const isConfigured =
  Boolean(connectionString) &&
  connectionString !== 'your_supabase_postgres_url' &&
  (connectionString.startsWith('postgres://') ||
    connectionString.startsWith('postgresql://'))

const isLocalhost =
  connectionString?.includes('localhost') ||
  connectionString?.includes('127.0.0.1')

const pool = isConfigured
  ? new Pool({
      connectionString,
      ssl: isLocalhost ? false : { rejectUnauthorized: false },
    })
  : null

export async function testDatabaseConnection() {
  if (!pool) {
    return {
      connected: false,
      error:
        'DATABASE_URL is not configured with a valid PostgreSQL connection string.',
    }
  }

  const result = await pool.query('SELECT NOW() AS now')
  return {
    connected: true,
    now: result.rows[0]?.now ?? null,
  }
}

export default pool
