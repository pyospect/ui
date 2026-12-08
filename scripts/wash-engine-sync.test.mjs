import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./wash-engine-sync.mjs", import.meta.url));
const canonical = new URL("../registry/lib/wash-engine/", import.meta.url);
const files = ["engine.ts", "variants.ts"];
const com = "src/components/brand-lab/wash-engine";
const news = "scripts/wash-engine";
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
const drift = Buffer.from("// drift\n");

async function fixture(t, layout) {
  const root = await mkdtemp(join(tmpdir(), "wash-engine-sync-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const paths = files.map((file) => join(root, layout, file));
  await mkdir(dirname(paths[0]), { recursive: true });
  for (let i = 0; i < paths.length; i++) await writeFile(paths[i], await readFile(new URL(files[i], canonical)));
  return { root, paths };
}

test("checks registry with no consumers and rejects ambiguous writes", () => {
  const local = run();
  assert.equal(local.status, 0, local.stderr);
  assert.match(local.stdout, /no consumer checked/);
  assert.equal(run("--write").status, 2);
  assert.equal(run("--pyonews", "/unused", "--pyonews", "/unused").status, 2);
});

test("checks two real layouts without writes, syncs drift explicitly and leaves other files alone", async (t) => {
  const a = await fixture(t, com);
  const b = await fixture(t, news);
  const untouched = join(dirname(a.paths[0]), "recipes.ts");
  await writeFile(untouched, drift);
  await writeFile(a.paths[0], drift);
  await writeFile(b.paths[1], drift);
  const args = ["--pyospect.com", a.root, "--pyonews", b.root];
  const check = run(...args);
  assert.equal(check.status, 1);
  assert.match(check.stderr, /Drift: pyospect\.com\/.+engine\.ts/);
  assert.match(check.stderr, /Drift: pyonews\/.+variants\.ts/);
  assert.deepEqual(await readFile(a.paths[0]), drift);
  assert.deepEqual(await readFile(b.paths[1]), drift);
  const write = run("--write", ...args);
  assert.equal(write.status, 0, write.stderr);
  assert.equal((write.stdout.match(/^Updated /gm) ?? []).length, 2);
  assert.deepEqual(await readFile(a.paths[0]), await readFile(new URL(files[0], canonical)));
  assert.deepEqual(await readFile(b.paths[1]), await readFile(new URL(files[1], canonical)));
  assert.deepEqual(await readFile(untouched), drift);
  assert.equal(run(...args).status, 0);
  assert.doesNotMatch(run("--write", ...args).stdout, /^Updated /m);
});

test("preflights all consumer files before writing and rejects symlinks", async (t) => {
  const a = await fixture(t, com);
  const b = await fixture(t, news);
  await writeFile(a.paths[0], drift);
  await rm(b.paths[1]);
  await symlink(a.paths[1], b.paths[1]);
  const result = run("--write", "--pyospect.com", a.root, "--pyonews", b.root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Not a regular file/);
  assert.deepEqual(await readFile(a.paths[0]), drift);
});
