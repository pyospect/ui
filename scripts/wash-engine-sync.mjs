import { lstat, readFile, realpath, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = "registry/lib/wash-engine";
const files = ["engine.ts", "variants.ts"];
const consumers = {
  "pyospect.com": "src/components/brand-lab/wash-engine",
  pyonews: "scripts/wash-engine",
};
const usage = `Usage:
  node scripts/wash-engine-sync.mjs
  node scripts/wash-engine-sync.mjs [--write] [--pyospect.com <checkout>] [--pyonews <checkout>]

Without --write, check only. With no consumers, check the canonical registry entry.`;

function parse(args) {
  const targets = [];
  let write = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--write" && !write) {
      write = true;
    } else if (Object.hasOwn(consumers, arg.slice(2)) && arg.startsWith("--")) {
      const key = arg.slice(2);
      const path = args[++i];
      if (!path || path.startsWith("--") || targets.some(({ name }) => name === key)) {
        throw new Error(`Provide one checkout for ${arg}.`);
      }
      targets.push({ name: key, path });
    } else {
      throw new Error(`Unrecognized or repeated argument: ${arg}`);
    }
  }
  if (write && !targets.length) throw new Error("--write requires at least one consumer checkout.");
  return { targets, write };
}

async function readConsumer(base, subdir, filename) {
  const path = join(base, subdir, filename);
  if (!(await lstat(path)).isFile()) throw new Error(`Not a regular file: ${path}`);
  const resolved = await realpath(path);
  const rel = relative(base, resolved);
  if (isAbsolute(rel) || rel === ".." || rel.startsWith(`..${sep}`) || resolved !== path) {
    throw new Error(`Refusing symlinked consumer path: ${path}`);
  }
  return { path, bytes: await readFile(path) };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === "--help") {
    console.log(usage);
    return;
  }
  let options;
  try {
    options = parse(args);
  } catch (error) {
    console.error(`${error.message}\n${usage}`);
    process.exitCode = 2;
    return;
  }
  const { targets, write } = options;
  const manifest = JSON.parse(await readFile(join(root, "registry.json"), "utf8"));
  const items = manifest.items.filter(({ name }) => name === "wash-engine");
  if (items.length !== 1) throw new Error("Expected exactly one canonical wash-engine registry item.");
  const canonical = new Map();
  for (const file of files) {
    const path = `${source}/${file}`;
    const expected = items[0].files.filter((entry) => entry.path === path);
    if (expected.length !== 1 || expected[0].target !== `@lib/wash-engine/${file}`) {
      throw new Error(`Missing or unexpected registry mapping for ${path}.`);
    }
    canonical.set(file, await readFile(join(root, path)));
  }
  const checks = [];
  for (const { name, path } of targets) {
    const base = await realpath(path);
    for (const [file, expected] of canonical) {
      const actual = await readConsumer(base, consumers[name], file);
      checks.push({ label: `${name}/${consumers[name]}/${file}`, ...actual, expected });
    }
  }
  let foundDrift = false;
  for (const { label, bytes, expected, path } of checks) {
    if (bytes.equals(expected)) {
      console.log(`OK ${label}`);
    } else if (write) {
      await writeFile(path, expected);
      console.log(`Updated ${label}`);
    } else {
      foundDrift = true;
      console.error(`Drift: ${label}`);
    }
  }
  if (foundDrift) {
    console.error("Review the consumer diff, then rerun with --write to sync from ui.");
    process.exitCode = 1;
  } else if (!checks.length) {
    console.log("OK canonical Wash engine registry mapping (2 files; no consumer checked).");
  }
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
