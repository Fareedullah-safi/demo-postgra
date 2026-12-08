import {Pool} from "pg";

export function getPool() {
  if (globalThis.postgresPool) {
    return globalThis.postgresPool;
  }

  const {PGHOST, POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD, DATABASE_URL} = process.env;

  let connection;

  if (PGHOST?.startsWith("/")) {
    // cPanel: connect through the PostgreSQL socket.
    if (!POSTGRES_DB || !POSTGRES_USER || !POSTGRES_PASSWORD) {
      throw new Error("Set POSTGRES_DB, POSTGRES_USER, and POSTGRES_PASSWORD in cPanel App Env.");
    }

    connection = {
      host: PGHOST,
      port: 5432,
      database: POSTGRES_DB,
      user: POSTGRES_USER,
      password: POSTGRES_PASSWORD,
    };
  } else {
    // Windows development or Neon: use the existing connection URL.
    if (!DATABASE_URL) {
      throw new Error("DATABASE_URL is missing.");
    }

    connection = {connectionString: DATABASE_URL};
  }

  globalThis.postgresPool = new Pool({
    ...connection,
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  return globalThis.postgresPool;
}
