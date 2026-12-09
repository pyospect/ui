import { useVisitAnalytics, type PublicPage } from "@/lib/ga4-consent"
import { PAGE_TITLES } from "@/lib/site-routes.mjs"
import catalog from "@/docs/catalog.json"

const pages: Record<string, PublicPage> = {
  ...Object.fromEntries(Object.entries(PAGE_TITLES).map(([path, title]) => [path, { path, title }])),
  ...Object.fromEntries(catalog.map(({ slug, title }) => {
    const path = `/docs/${slug}`
    return [path, { path, title }]
  })),
}

export function VisitAnalytics({ route }: { route: string }) {
  const page = Object.hasOwn(pages, route) ? pages[route] : null
  const { choice, choose, enabled } = useVisitAnalytics(import.meta.env.VITE_GA4_MEASUREMENT_ID, "https://ui.pyospect.com", page, import.meta.env.DEV)
  if (!enabled) return null
  return (
    <aside className="site-chrome bg-surface"><div className="mx-auto max-w-[1160px] px-4 pb-8 sm:px-6"><details className="site-copy text-sm leading-6 text-text-2">
      <summary className="w-fit cursor-pointer underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">방문 분석 설정</summary>
      <p className="mt-2 max-w-prose">허용하면 Google 애널리틱스가 분석 쿠키와 기본 브라우저 정보를 사용해 공개 문서 조회를 집계해요. 입력값, 주소 검색값, 이전 페이지 주소는 보내지 않아요. Google 광고용 신호는 사용하지 않고, 언제든 허용을 취소할 수 있어요.</p>
      <p className="mt-2" role="status">{choice === "allow" ? "방문 분석을 허용했어요." : choice === "deny" ? "방문 분석을 허용하지 않아요." : "방문 분석이 꺼져 있어요."}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button className="min-h-11 rounded-full border border-border px-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" type="button" onClick={() => choose("deny")}>허용 안 함</button>
        <button className="min-h-11 rounded-full border border-border px-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" type="button" onClick={() => choose("allow")}>허용</button>
      </div>
    </details></div></aside>
  )
}
