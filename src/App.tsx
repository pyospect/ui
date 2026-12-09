import { Monitor, Moon, Sun } from "lucide-react"
import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from "react"
import { useRoute, href } from "@/lib/router"
import { VisitAnalytics } from "@/site/visit-analytics"
import { BrandMenu } from "@/site/brand-menu"
import { Home } from "@/pages/Home"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { version } from "../package.json"
import { DOCS_HOME, PAGE_TITLES, resolvePage } from "@/lib/site-routes.mjs"
import catalog from "@/docs/catalog.json"
import { ExternalLink, GITHUB, HELP_LINK, RESOURCES } from "@/site/links"
import { PageFrame } from "@/pages/PageFrame"
import { isDarkMode, normalizeMode, readStoredMode, SYSTEM_COLOR_QUERY, THEME_STORAGE_KEY } from "@/lib/color-mode"

const Install = lazy(() => import("@/pages/Install").then((module) => ({ default: module.Install })))
const Rules = lazy(() => import("@/pages/Rules").then((module) => ({ default: module.Rules })))
const ComponentExamples = lazy(() => import("@/pages/Examples").then((module) => ({ default: module.ComponentExamples })))
const AiExamples = lazy(() => import("@/pages/Examples").then((module) => ({ default: module.AiExamples })))
const Docs = lazy(() => import("@/pages/Docs").then((module) => ({ default: module.Docs })))
const Themes = lazy(() => import("@/pages/Themes").then((module) => ({ default: module.Themes })))
const Lab = lazy(() => import("@/pages/Lab").then((module) => ({ default: module.Lab })))

class RouteBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return <main className="mx-auto grid max-w-[1160px] gap-6 px-6 py-14"><h1 className="site-heading brand-heading">화면을 불러오지 못했어요</h1><p className="site-copy brand-body text-text-2">연결 상태를 확인하고 다시 시도해 주세요.</p><button type="button" className="w-fit rounded-full bg-brand px-6 py-3 text-sm font-medium text-brand-text" onClick={() => window.location.reload()}>다시 불러오기</button></main>
    return this.props.children
  }
}

const NAV_PATHS = ["/install", DOCS_HOME, "/themes", "/lab", "/rules"]
const FOOTER_EXTERNAL = [
  ["GitHub 저장소", GITHUB],
  ["npm 패키지", "https://www.npmjs.com/package/pyospectui"],
  ["만든 사람의 사이트 (pyospect.com)", "https://pyospect.com"],
] as const
const navClass = "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-2 transition-colors hover:bg-surface-2 hover:text-text site-nav-link"
const footerClass = "rounded-md py-1 transition-colors hover:text-text"

function focusMain() {
  const main = document.querySelector<HTMLElement>("#page-content main")
  if (!main) return
  main.tabIndex = -1
  main.focus({ preventScroll: true })
}

export default function App() {
  const [mode, setMode] = useState(readStoredMode)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(SYSTEM_COLOR_QUERY).matches)
  const dark = isDarkMode(mode, systemDark)
  const ThemeIcon = mode === "system" ? Monitor : mode === "dark" ? Moon : Sun
  useEffect(() => {
    const media = window.matchMedia(SYSTEM_COLOR_QUERY)
    const update = () => setSystemDark(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    document.documentElement.style.colorScheme = dark ? "dark" : "light"
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(document.documentElement).getPropertyValue("--bg").trim())
    try { localStorage.setItem(THEME_STORAGE_KEY, mode) } catch {}
  }, [dark, mode])
  useEffect(() => {
    const update = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return
      setMode(normalizeMode(event.newValue))
    }
    window.addEventListener("storage", update)
    return () => window.removeEventListener("storage", update)
  }, [])
  const path = useRoute()
  const page = resolvePage(path, catalog)
  const shell = path === "/themes"
  const section = page.kind === "docs" ? DOCS_HOME : path
  useEffect(() => {
    document.title = path === "/" ? page.title : `${page.title} | pyospectui`
  }, [page.title, path])

  const screen = page.kind === "docs" ? <Docs slug={page.slug} />
    : page.kind === "missing" ? <PageFrame title={page.title} sub="주소를 확인하거나 첫 화면에서 다시 시작해 주세요."><a className="site-link w-fit underline underline-offset-4" href={href("/")}>pyospectui 첫 화면</a></PageFrame>
    : path === "/install" ? <Install />
    : path === "/rules" ? <Rules />
    : path === "/themes" ? <Themes />
    : path === "/lab" ? <Lab />
    : path === "/components" ? <ComponentExamples />
    : path === "/ai" ? <AiExamples />
    : <Home />

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#page-content" className="site-skip-link" onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        focusMain()
      }}>본문으로 건너뛰기</a>
      <header className="site-chrome site-header sticky top-0 z-40 shrink-0">
        <div className={cn("site-topbar relative mx-auto max-w-[1160px] px-3 md:px-6", shell && "lg:max-w-none")}>
          <a href={href("/")} className="site-identity inline-flex min-w-0 items-center gap-2 text-base font-medium leading-6 text-text">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} className="size-5 shrink-0" width="20" height="20" alt="" />pyospectui
          </a>
          <nav aria-label="UI 문서 메뉴" className="site-section-nav flex min-w-0 items-center gap-1 overflow-x-auto text-sm leading-5 text-text-2 [scrollbar-width:none]">
            {NAV_PATHS.map((to) => (
              <a key={to} href={href(to)} aria-current={to === section ? "page" : undefined} className={navClass}>
                {to === DOCS_HOME ? PAGE_TITLES["/docs"] : PAGE_TITLES[to]}
              </a>
            ))}
          </nav>
          <div className="site-top-actions flex items-center gap-1 md:gap-2">
            <BrandMenu />
            <Select value={mode} onValueChange={(value) => setMode(normalizeMode(value))}>
              <SelectTrigger aria-label="화면 테마" className="h-11 w-11 justify-center rounded-full p-2 md:w-32 md:justify-between md:px-3 max-md:[&>svg:last-child]:hidden">
                <ThemeIcon className="size-4 md:hidden" aria-hidden />
                <span className="max-md:sr-only"><SelectValue /></span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">밝게</SelectItem>
                <SelectItem value="dark">어둡게</SelectItem>
                <SelectItem value="system">시스템 설정</SelectItem>
              </SelectContent>
            </Select>
            <a href={HELP_LINK.href} className="site-help-link shrink-0">{HELP_LINK.label}</a>
          </div>
        </div>
      </header>

      <div id="page-content" className="contents">
        <RouteBoundary key={path}>
          <Suspense fallback={<main role="status" className="site-copy brand-body mx-auto min-h-[50dvh] max-w-[1160px] px-6 py-14 text-text-2">화면을 불러오고 있어요.</main>}>
            {screen}
          </Suspense>
        </RouteBoundary>
      </div>

      <footer className={cn("site-chrome mt-auto shrink-0 bg-surface", shell && "lg:hidden")}>
        <div className="mx-auto grid max-w-[1160px] gap-8 px-4 py-12 sm:grid-cols-[1fr_auto] sm:px-6">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 text-base font-medium leading-6 tracking-normal text-text"><img src={`${import.meta.env.BASE_URL}favicon.svg`} className="size-5 shrink-0" width="20" height="20" alt="" />pyospectui</div>
            <p className="text-sm leading-5 text-text-2 text-pretty">한국어 제품을 만들 때 쓰는 디자인 규칙과 컴포넌트를 공개해요.</p>
            <p className="text-xs leading-4 text-text-3">고경표가 만들어요. MIT 라이선스. v{version}</p>
          </div>
          <nav aria-label="프로젝트와 참고 문서" className="grid content-start gap-1 text-sm leading-5 text-text-2">
            <a href={HELP_LINK.href} className={footerClass}>{HELP_LINK.label}</a>
            {RESOURCES.map(([label, to]) => <a key={to} href={to} className={footerClass}>{label}</a>)}
            {FOOTER_EXTERNAL.map(([label, to]) => <ExternalLink key={to} href={to} className={footerClass}>{label}</ExternalLink>)}
          </nav>
        </div>
      </footer>
      <VisitAnalytics route={path} />
    </div>
  )
}
