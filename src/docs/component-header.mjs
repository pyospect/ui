// One grammar for hosted component docs and the TASTE header lint.
export const DOC_KEYS = Object.freeze(["Naming", "Variant", "Token", "Structure", "Usage Rule"])

export function readComponentHeader(source) {
  const match = source.match(/^\/\*\*([\s\S]*?)\*\//)
  if (!match) return null
  const raw = match[1]
  const body = raw.split(/\r?\n/).map((line) => line.replace(/^\s*\*\s?/, "").trimEnd())
  const name = body.find((line) => line.trim())?.trim() ?? ""
  const lines = {}
  const keys = []
  let current = null
  for (const line of body) {
    const key = DOC_KEYS.find((field) => line.startsWith(field) && /^\s/.test(line.slice(field.length)))
    if (key) {
      keys.push(key)
      current = Object.hasOwn(lines, key) ? null : key
      if (current) lines[current] = line.slice(current.length).trim()
    } else if (current && line.trim() && /^\s/.test(line)) {
      lines[current] += " " + line.trim()
    } else if (line.trim()) {
      current = null
    }
  }
  return { name, raw, keys, lines }
}
