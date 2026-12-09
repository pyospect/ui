export const DOC_KEYS: readonly ["Naming", "Variant", "Token", "Structure", "Usage Rule"]
export type DocKey = (typeof DOC_KEYS)[number]
export type ComponentHeader = {
  name: string
  raw: string
  keys: DocKey[]
  lines: Partial<Record<DocKey, string>>
}
export function readComponentHeader(source: string): ComponentHeader | null
