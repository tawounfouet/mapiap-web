// Forward-only SQL migrations for the MAPIAP Neon development/preview branches.
// Uses the psql executable. Database credentials are passed via child environment,
// never as CLI arguments or logged. Production is intentionally disallowed.
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { resolve, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dir = resolve(here, "../db/migrations");
const migrationFiles = readdirSync(dir)
  .filter((name) => /^[0-9]{4}_[a-z0-9_]+\.sql$/.test(name))
  .sort();
const dryRun = process.argv.includes("--dry-run");

if (migrationFiles.length === 0) {
  console.error("Aucune migration versionnée.");
  process.exit(1);
}

if (!process.env.DATABASE_URL && dryRun) {
  for (const file of migrationFiles) console.log("À vérifier : " + file);
  process.exit(0);
}

const branchId = process.env.MAPIAP_NEON_BRANCH_ID;
const allowedBranches = new Set([
  "br-tiny-lab-bgnhrra9", // development
  "br-morning-waterfall-bgaag1y2", // staging-preview
]);
if (!allowedBranches.has(branchId)) {
  console.error("MAPIAP_NEON_BRANCH_ID non autorisé. Production interdite.");
  process.exit(1);
}

const connection = process.env.DATABASE_URL;
if (!connection) {
  console.error("DATABASE_URL absente.");
  process.exit(1);
}

let url;
try {
  url = new URL(connection);
  if (!["postgres:", "postgresql:"].includes(url.protocol)) throw new Error();
  if (!url.hostname || !url.username || !url.pathname) throw new Error();
} catch {
  console.error("DATABASE_URL invalide.");
  process.exit(1);
}

const childEnv = { ...process.env };
delete childEnv.DATABASE_URL;
Object.assign(childEnv, {
  PGHOST: url.hostname,
  PGPORT: url.port || "5432",
  PGUSER: decodeURIComponent(url.username),
  PGPASSWORD: decodeURIComponent(url.password),
  PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
  PGSSLMODE: url.searchParams.get("sslmode") || "require",
});
if (childEnv.PGDATABASE !== "mapiap") {
  console.error("Seule la base 'mapiap' est autorisée.");
  process.exit(1);
}

function psql(args) {
  return execFileSync(
    "psql",
    ["-X", "--no-psqlrc", "--set=ON_ERROR_STOP=1", ...args],
    { env: childEnv, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  ).trim();
}

try {
  const connectedBranchId = psql([
    "-t",
    "-A",
    "-c",
    "SELECT current_setting('neon.branch_id', true)",
  ]);
  if (connectedBranchId !== branchId) {
    throw new Error("Branche Neon réelle différente de MAPIAP_NEON_BRANCH_ID.");
  }
  let hasJournal =
    psql([
      "-t",
      "-A",
      "-c",
      "SELECT to_regclass('public.mapiap_schema_migrations') IS NOT NULL",
    ]) === "t";
  const applied = new Set(
    hasJournal
      ? psql([
          "-t",
          "-A",
          "-c",
          "SELECT version FROM public.mapiap_schema_migrations",
        ])
          .split("\n")
          .filter(Boolean)
      : [],
  );
  for (const file of migrationFiles) {
    const version = basename(file).slice(0, 4);
    if (applied.has(version)) {
      console.log("Déjà appliquée : " + version);
      continue;
    }
    if (dryRun) {
      console.log("À appliquer : " + version);
      continue;
    }
    if (!hasJournal && version !== "0001") {
      throw new Error("Initialisation de journal manquante.");
    }
    // --single-transaction prevents partially applied DDL if a statement fails.
    psql(["--single-transaction", "--file", resolve(dir, file)]);
    const registered = psql([
      "-t",
      "-A",
      "-c",
      "SELECT count(*) FROM public.mapiap_schema_migrations WHERE version = '" +
        version +
        "'",
    ]);
    if (registered !== "1") {
      throw new Error("Journal de migration incomplet.");
    }
    hasJournal = true;
    applied.add(version);
    console.log("Appliquée : " + version);
  }
  console.log("Contrôle des migrations terminé.");
} catch {
  // Avoid printing driver errors containing the database host, URLs or secrets.
  console.error(
    "Échec du contrôle/migration DB. Vérifier la connexion et les journaux sûrs.",
  );
  process.exit(1);
}
