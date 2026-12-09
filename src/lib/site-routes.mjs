export const PAGE_TITLES = Object.freeze({
  "/": "pyospectui",
  "/install": "시작하기",
  "/docs": "문서",
  "/themes": "테마",
  "/lab": "실험실",
  "/rules": "규칙",
  "/components": "컴포넌트 예시",
  "/ai": "AI 협업 패턴",
})

export const DEFAULT_DOC = "button"
export const DOCS_HOME = docPath(DEFAULT_DOC)
export function docPath(slug) {
  return `/docs/${slug}`
}

export function parseHash(hash) {
  const raw = hash.replace(/^#/, "")
  const i = raw.indexOf("?")
  const path = (i < 0 ? raw : raw.slice(0, i)).replace(/\/+$/, "") || "/"
  return { path, query: new URLSearchParams(i < 0 ? "" : raw.slice(i + 1)) }
}

export function resolvePage(path, catalog) {
  if (path === "/docs" || path.startsWith("/docs/")) {
    const slug = path === "/docs" ? DEFAULT_DOC : path.slice("/docs/".length)
    return { kind: "docs", slug, title: catalog.find((doc) => doc.slug === slug)?.title ?? "문서를 찾을 수 없어요" }
  }
  if (Object.hasOwn(PAGE_TITLES, path)) {
    return { kind: "page", title: PAGE_TITLES[path] }
  }
  return { kind: "missing", title: "페이지를 찾을 수 없어요" }
}
