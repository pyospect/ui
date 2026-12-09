// The lightweight JSON catalog owns documentation labels, grouping and route order.
import { readFileSync } from "node:fs"
import ts from "typescript"
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")
const catalog = JSON.parse(read("src/docs/catalog.json"))
const path = "src/docs/demos.tsx"
const program = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)
const declarations = program.statements.filter(ts.isVariableStatement)
  .flatMap((statement) => [...statement.declarationList.declarations])
const declaration = declarations.find((item) => ts.isIdentifier(item.name) && item.name.text === "DEMO_CONTENT")
let content = declaration?.initializer
if (content && ts.isSatisfiesExpression(content)) content = content.expression
if (!content || !ts.isObjectLiteralExpression(content)) {
  throw new Error(`catalog-check: ${path} must define a literal DEMO_CONTENT lookup`)
}
const demoSlugs = content.properties.map((property) => {
  if (!ts.isPropertyAssignment(property) || !(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))) {
    throw new Error("catalog-check: demo keys must be explicit component slugs")
  }
  return property.name.text
})
if (!Array.isArray(catalog) || !catalog.length || catalog.some((entry) =>
  !/^[a-z][a-z0-9-]*$/.test(entry?.slug ?? "") ||
  typeof entry?.title !== "string" || !entry.title.trim() ||
  !["기본", "AI 협업 패턴"].includes(entry?.group)
)) {
  throw new Error("catalog-check: documentation metadata is empty or malformed")
}
const nav = new Set(catalog.map((entry) => entry.slug))
const demos = new Set(demoSlugs)
if (nav.size !== catalog.length || demos.size !== demoSlugs.length) {
  throw new Error("catalog-check: duplicate documentation or preview slug")
}
const missing = [...nav].filter((slug) => !demos.has(slug))
const orphaned = [...demos].filter((slug) => !nav.has(slug))
if (missing.length || orphaned.length) {
  throw new Error(`catalog-check: missing previews [${missing}]; unlisted previews [${orphaned}]`)
}
console.log(`catalog-check: ${catalog.length} documentation routes have exactly one preview`)
