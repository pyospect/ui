import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import test from "node:test"

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url))

test("favicon is byte-for-byte the shared platform mark", () => {
  assert.equal(
    createHash("sha256").update(read("public/favicon.svg")).digest("hex"),
    "0e80cdd12d601f6b30399726aa2483df1854f3b66e8033f1184cd7de22d05cb2"
  )
})

test("share image and icon pixel dimensions match their metadata", () => {
  const html = read("index.html").toString()
  for (const [file, width, height] of [["og.png", 1200, 630], ["favicon-32.png", 32, 32],
    ["apple-touch-icon.png", 180, 180], ["icon-512.png", 512, 512]]) {
    const png = read(`public/${file}`)
    assert.equal(png.subarray(1, 4).toString(), "PNG")
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height], file)
  }
  assert.match(html, /property="og:image" content="https:\/\/ui\.pyospect\.com\/og\.png"/)
  assert.match(html, /property="og:image:width" content="1200"/)
  assert.match(html, /property="og:image:height" content="630"/)
  assert.match(html, /property="og:image:alt" content="[^"]*한국어 제품을 위한 디자인 시스템"/)
  assert.match(html, /name="twitter:image:alt" content="[^"]+"/)
})
