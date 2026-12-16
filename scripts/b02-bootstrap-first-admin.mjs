// Guarded, manual initial MAPIAP administrator grant on Neon DEVELOPMENT ONLY.
// Never used in app startup, CI or Preview deployments.
import { spawnSync } from "node:child_process";

const branchId = "br-tiny-lab-bgnhrra9";
const apply = process.argv.includes("--apply");

if (!apply) {
  console.log("B02 dry run: no SQL executed and no account created.");
  console.log(
    "For a reviewed bootstrap, follow docs/implementation/B02_FIRST_ADMIN_RUNBOOK.md.",
  );
  process.exit(0);
}

if (process.env.CI || process.env.VERCEL || process.env.VERCEL_ENV) {
  console.error("First administrator bootstrap is forbidden in CI/Vercel.");
  process.exit(1);
}

const subject = process.env.MAPIAP_ADMIN_AUTH_SUBJECT ?? "";
const displayName = process.env.MAPIAP_ADMIN_DISPLAY_NAME ?? "";
const approval = process.env.MAPIAP_ADMIN_APPROVAL_REF ?? "";
const declaredBranch = process.env.MAPIAP_NEON_BRANCH_ID ?? "";
const connection = process.env.DATABASE_URL ?? "";

if (
  declaredBranch !== branchId ||
  !/^[a-zA-Z0-9_-]{1,128}$/.test(subject) ||
  displayName.trim().length < 2 ||
  displayName.length > 120 ||
  /[\u0000-\u001f]/.test(displayName) ||
  approval.trim().length < 8 ||
  !connection
) {
  console.error(
    "B02 bootstrap refused: missing review, subject, or development branch.",
  );
  process.exit(1);
}

let url;
try {
  url = new URL(connection);
  if (!["postgres:", "postgresql:"].includes(url.protocol)) {
    throw new Error("invalid protocol");
  }
  if (!url.hostname.endsWith(".neon.tech") || !url.username) {
    throw new Error("invalid host");
  }
  if (decodeURIComponent(url.pathname.slice(1)) !== "mapiap") {
    throw new Error("invalid database");
  }
} catch {
  console.error("B02 bootstrap refused: invalid Neon connection.");
  process.exit(1);
}

const pgEnv = {
  ...process.env,
  PGHOST: url.hostname,
  PGPORT: url.port || "5432",
  PGUSER: decodeURIComponent(url.username),
  PGPASSWORD: decodeURIComponent(url.password),
  PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
  PGSSLMODE: "require",
};
delete pgEnv.DATABASE_URL;
delete pgEnv.MAPIAP_ADMIN_AUTH_SUBJECT;
delete pgEnv.MAPIAP_ADMIN_APPROVAL_REF;

const statements = String.raw`
SELECT pg_advisory_xact_lock(26120602);
DO $bootstrap$
BEGIN
  IF current_setting('neon.branch_id', true)
    IS DISTINCT FROM 'br-tiny-lab-bgnhrra9' THEN
    RAISE EXCEPTION 'BRANCH_MISMATCH';
  END IF;
  IF EXISTS (SELECT 1 FROM public.app_user_roles WHERE role = 'admin') THEN
    RAISE EXCEPTION 'ADMIN_EXISTS';
  END IF;
END
$bootstrap$;
INSERT INTO public.app_users (auth_subject, display_name, status)
VALUES (:'auth_subject', :'display_name', 'active');
INSERT INTO public.app_user_roles (user_id, role)
SELECT id, 'admin' FROM public.app_users
WHERE auth_subject = :'auth_subject';
SELECT 'B02_ADMIN_ROLE_CREATED:' || count(*) FROM public.app_user_roles r
JOIN public.app_users u ON u.id = r.user_id
WHERE u.auth_subject = :'auth_subject'
AND u.status = 'active' AND r.role = 'admin';
`;

const result = spawnSync(
  "psql",
  [
    "-X",
    "--no-psqlrc",
    "--set=ON_ERROR_STOP=1",
    "--single-transaction",
    "-A",
    "-t",
    "-q",
    "--set",
    "auth_subject=" + subject,
    "--set",
    "display_name=" + displayName.trim(),
    "--file",
    "-",
  ],
  {
    env: pgEnv,
    input: statements,
    encoding: "utf8",
    timeout: 30000,
    maxBuffer: 64 * 1024,
  },
);

const bootstrapCommitted = result.stdout
  ?.split("\n")
  .some((line) => line.trim() === "B02_ADMIN_ROLE_CREATED:1");

if (result.status !== 0 || result.error || !bootstrapCommitted) {
  console.error(
    "B02 bootstrap refused or failed; no successful grant confirmed.",
  );
  process.exit(1);
}

console.log("B02 first administrator role granted on Neon DEVELOPMENT only.");
console.log(
  "Record the approval reference in the private project decision log.",
);
