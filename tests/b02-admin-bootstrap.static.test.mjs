import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const script = new URL(
  "../scripts/b02-bootstrap-first-admin.mjs",
  import.meta.url,
);

test("B02 bootstrap dry-run does not need secrets or mutate a DB", () => {
  const result = spawnSync(process.execPath, [script.pathname, "--dry-run"], {
    encoding: "utf8",
    env: { PATH: process.env.PATH },
  });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /no SQL executed/);
});

test("B02 bootstrap rejects apply in CI, before DB access", () => {
  const result = spawnSync(process.execPath, [script.pathname, "--apply"], {
    encoding: "utf8",
    env: { PATH: process.env.PATH, CI: "1" },
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /forbidden in CI/);
});

test("B02 bootstrap refuses missing approval and branch", () => {
  const result = spawnSync(process.execPath, [script.pathname, "--apply"], {
    encoding: "utf8",
    env: { PATH: process.env.PATH },
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /bootstrap refused/);
});
