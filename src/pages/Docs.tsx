import { useState } from "react"
import { Button } from "@/components/ui/button"
import { CopyCommand } from "@/components/ui/copy-command"
import { CodeBlock } from "@/components/ui/code-block"
import { DEMOS, type Demo } from "@/docs/demos"
import { DOC_KEYS, readComponentHeader } from "@/docs/component-header.mjs"
import { href } from "@/lib/router"
import { DOCS_HOME, docPath } from "@/lib/site-routes.mjs"
import styles from "./Docs.module.css"

const GROUPS = [...new Set(DEMOS.map((demo) => demo.group))]
const BUTTON_PROPS = [
  ["hierarchy", "버튼 강조 수준. primary, secondary, ghost, tint. 기본값: primary."],
  ["size", "버튼 크기. sm, md, lg. 기본값: md."],
  ["disabled", "버튼 비활성화. 기본값: false."],
  ["type", "HTML 버튼 유형. button, submit, reset. 기본값: button."],
  ["children", "버튼 레이블과 선택 아이콘. 아이콘은 앞이나 뒤에 한 개만 배치."],
] as const


export function Docs({ slug }: { slug: string }) {
  const demo = DEMOS.find((d) => d.slug === slug)

  return (
    <main className={styles.layout}>
      <aside className={styles.sidebar}>
        <nav aria-label="컴포넌트 문서 목록" className={styles.sidebarNav}>
          {GROUPS.map((g) => (
            <div key={g} className={styles.sidebarGroup}>
              <div className={styles.sidebarGroupTitle}>{g}</div>
              {DEMOS.filter((d) => d.group === g).map((d) => (
                <a
                  key={d.slug}
                  href={href(docPath(d.slug))}
                  aria-current={d.slug === demo?.slug ? "page" : undefined}
                  className={styles.sidebarLink}
                >
                  {d.title}
                </a>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      {demo ? <DocArticle key={demo.slug} demo={demo} /> : <article className={styles.article}>
        <header className={styles.pageHeading}>
          <h1 className="site-heading brand-heading">문서를 찾을 수 없어요</h1>
          <p className="site-copy brand-body text-text-2">주소를 확인하거나 컴포넌트 목록에서 보고 싶은 문서를 골라 주세요.</p>
        </header>
        <a href={href(DOCS_HOME)} className={styles.returnLink}>첫 컴포넌트 문서 보기</a>
      </article>}
    </main>
  )
}

function DocArticle({ demo }: { demo: Demo }) {
  const doc = readComponentHeader(demo.source)
  const [showCode, setShowCode] = useState(false)
  const idx = DEMOS.indexOf(demo)
  const prev = DEMOS[idx - 1]
  const next = DEMOS[idx + 1]

  return (
      <article className={styles.article}>
        <header className={styles.pageHeading}>
          <h1 className="site-heading brand-heading font-medium">{demo.title}</h1>
          <div className="text-xs font-medium leading-4 text-text-3">{demo.group}</div>
          <p className="site-copy brand-body text-text-2 text-pretty">{demo.summary}</p>
        </header>

        <section className={styles.section} aria-labelledby="doc-install-title">
          <h2 id="doc-install-title" className={styles.sectionTitle}>설치</h2>
          <CopyCommand command={`npx pyospectui ${demo.slug}`} />
          <p className="site-copy site-prose text-text-2 text-pretty">
            프로젝트에 pyospect 테마가 없으면 테마를 먼저 같이 받아요. 이미 있으면 컴포넌트만 받고 색은 그대로예요. 브랜드 색은 <a href={href("/themes")} className="site-link font-medium underline underline-offset-4">테마 페이지</a>에서 골라요.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="doc-preview-title">
          <div className={styles.previewHeading}>
            <h2 id="doc-preview-title" className={styles.sectionTitle}>미리보기</h2>
            <Button hierarchy={showCode ? "tint" : "secondary"} size="sm" onClick={() => setShowCode((v) => !v)} aria-expanded={showCode} aria-controls="doc-preview-code">
              {showCode ? "코드 닫기" : "코드 보기"}
            </Button>
          </div>
          {/* surface components sit on bg; everything else is shown on a surface panel */}
          <div data-doc-preview={demo.slug} data-level={demo.stage === "bg" ? "bg" : "surface"} className={`${styles.preview} ${demo.stage === "bg" ? styles.previewBg : styles.previewSurface}`}>
            {demo.demo}
          </div>
          <div id="doc-preview-code" className={styles.code} hidden={!showCode}>{showCode && <CodeBlock code={demo.code} />}</div>
        </section>

        {demo.slug === "button" && (
          <section className={styles.section} aria-labelledby="doc-props-title">
            <h2 id="doc-props-title" className={styles.sectionTitle}>속성 (Props)</h2>
            <dl className={styles.metadata}>
              {BUTTON_PROPS.map(([name, description]) => (
                <div key={name} className={styles.metadataRow}>
                  <dt>{name}</dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className={styles.section} aria-labelledby="doc-contract-title">
          <h2 id="doc-contract-title" className={styles.sectionTitle}>사용 기준</h2>
          <dl className={styles.metadata}>
            {DOC_KEYS.filter((k) => demo.slug !== "button" || k !== "Variant").map((k) => (
              <div key={k} className={styles.metadataRow}>
                <dt>{k}</dt>
                <dd>{doc?.lines[k] ?? ""}</dd>
              </div>
            ))}
          </dl>
        </section>

        <nav className={styles.pageNav} aria-label="이전 및 다음 문서">
          {prev && <a rel="prev" href={href(docPath(prev.slug))} className={styles.pageNavLink}>이전: {prev.title}</a>}
          {next && <a rel="next" href={href(docPath(next.slug))} className={styles.pageNavLink}>다음: {next.title}</a>}
        </nav>
      </article>
  )
}
