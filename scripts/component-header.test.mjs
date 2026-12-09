import assert from "node:assert/strict"
import test from "node:test"
import { DOC_KEYS, readComponentHeader } from "../src/docs/component-header.mjs"

test("reads the docs prose using the same key order as TASTE lint", () => {
  const source = ["/**", " * Card", " * Naming     Card", " * Variant    md", " *   extra context", " * Token      surface", " * Structure  title then body", " * Usage Rule keep related copy together", " */"].join("\r\n")
  const header = readComponentHeader(source)
  assert.equal(header.name, "Card")
  assert.deepEqual(header.keys, DOC_KEYS)
  assert.equal(header.lines.Variant, "md extra context")
  assert.equal(header.lines.Token, "surface")
})

test("detects duplicate fields without overwriting the first prose and leaves other comments out", () => {
  const source = ["/**", " * Title", " * Variant", " * Naming one", " * Naming two", " *   duplication", " * Token foo", " */", "/** Usage Rule unrelated */"].join("\n")
  const header = readComponentHeader(source)
  assert.deepEqual(header.keys, ["Naming", "Naming", "Token"])
  assert.equal(header.lines.Naming, "one")
  assert.equal(header.lines["Usage Rule"], undefined)
  assert.equal(readComponentHeader("import x from 'x'\n" + source), null)
})
