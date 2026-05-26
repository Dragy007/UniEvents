import { execSync, spawn } from "child_process"
import { existsSync } from "fs"
import net from "net"
import path from "path"
import EmbeddedPostgres from "embedded-postgres"
import pg from "pg"

const PORT = 5432
const DB_DIR = path.join(__dirname, "..", ".pgdata")
const API_ROOT = path.join(__dirname, "..")

function portInUse(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host: "127.0.0.1" }, () => {
      socket.destroy()
      resolve(true)
    })
    socket.on("error", () => resolve(false))
  })
}

function runPrisma(args: string) {
  execSync(`npx prisma ${args}`, {
    cwd: API_ROOT,
    stdio: "inherit",
    env: process.env,
  })
}

async function ensureAppDatabase() {
  const adminUrl =
    "postgresql://unievents:unievents_dev_2024@127.0.0.1:5432/postgres"
  const client = new pg.Client({ connectionString: adminUrl })
  await client.connect()
  const exists = await client.query(
    "SELECT 1 FROM pg_database WHERE datname = 'unievents'"
  )
  if (exists.rowCount === 0) {
    await client.query("CREATE DATABASE unievents")
    console.log("✅ Created database: unievents")
  }
  await client.end()
}

async function main() {
  let embedded: EmbeddedPostgres | null = null

  if (!(await portInUse(PORT))) {
    console.log("🐘 Starting embedded PostgreSQL (first run may download binaries)...")
    embedded = new EmbeddedPostgres({
      databaseDir: DB_DIR,
      user: "unievents",
      password: "unievents_dev_2024",
      port: PORT,
      persistent: true,
    })
    const dataReady =
      existsSync(DB_DIR) && existsSync(path.join(DB_DIR, "PG_VERSION"))
    if (!dataReady) {
      await embedded.initialise()
    }
    await embedded.start()
    console.log(`✅ Embedded PostgreSQL ready on port ${PORT}`)
  } else {
    console.log(`✅ PostgreSQL already listening on port ${PORT}`)
  }

  await ensureAppDatabase()

  const migrationsDir = path.join(API_ROOT, "prisma", "migrations")
  const hasMigrations =
    existsSync(migrationsDir) &&
    existsSync(path.join(migrationsDir, "migration_lock.toml"))

  if (hasMigrations) {
    try {
      runPrisma("migrate deploy")
    } catch {
      console.log("📦 migrate deploy failed, using db push...")
      runPrisma("db push --accept-data-loss")
    }
  } else {
    console.log("📦 Applying schema (db push)...")
    runPrisma("db push --accept-data-loss")
  }

  try {
    runPrisma("db seed")
  } catch (e) {
    console.warn("⚠️  Seed skipped or already applied")
  }

  const server = spawn("npx", ["tsx", "watch", "src/server.ts"], {
    cwd: API_ROOT,
    stdio: "inherit",
    env: process.env,
    shell: true,
  })

  const shutdown = async () => {
    server.kill()
    if (embedded) await embedded.stop()
    process.exit(0)
  }

  process.on("SIGINT", shutdown)
  process.on("SIGTERM", shutdown)
}

main().catch((err) => {
  console.error("❌ Failed to start API with database:", err)
  process.exit(1)
})
