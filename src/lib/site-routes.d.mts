export const PAGE_TITLES: Readonly<Record<string, string>>
export const DEFAULT_DOC: string
export const DOCS_HOME: string
export function docPath(slug: string): string
export function parseHash(hash: string): { path: string; query: URLSearchParams }
export function resolvePage(path: string, catalog: readonly { slug: string; title: string }[]):
  | { kind: "docs"; slug: string; title: string }
  | { kind: "page" | "missing"; title: string }
