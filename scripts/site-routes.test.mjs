import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { DOCS_HOME, PAGE_TITLES, docPath, parseHash, resolvePage } from "../src/lib/site-routes.mjs"

const catalog = JSON.parse(readFileSync(new URL("../src/docs/catalog.json", import.meta.url), "utf8"))

test("preserves brand queries and normalizes harmless trailing slashes", () => {
  assert.equal(parseHash("").path, "/")
  const { path, query } = parseHash("#/docs/button/?brand=3366ff&sample=1")
  assert.equal(path, DOCS_HOME)
  assert.equal(query.get("brand"), "3366ff")
  assert.equal(query.get("sample"), "1")
  assert.equal(parseHash("#/themes/").path, "/themes")
})

test("every published component slug has a unique route and title", () => {
  assert.equal(new Set(catalog.map((entry) => entry.slug)).size, catalog.length)
  assert.deepEqual(resolvePage("/docs", catalog), resolvePage(DOCS_HOME, catalog))
  for (const entry of catalog) {
    assert.deepEqual(resolvePage(docPath(entry.slug), catalog), { kind: "docs", slug: entry.slug, title: entry.title })
  }
})

test("known screens keep route names and unknown screens don't render home", () => {
  for (const [path, title] of Object.entries(PAGE_TITLES)) {
    if (path !== "/docs") assert.deepEqual(resolvePage(path, catalog), { kind: "page", title })
  }
  for (const path of ["/not-found", "/install/extra", "constructor"]) {
    assert.equal(resolvePage(path, catalog).kind, "missing")
  }
  assert.equal(resolvePage("/docs/not-a-component", catalog).title, "문서를 찾을 수 없어요")
})
