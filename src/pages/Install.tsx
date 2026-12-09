import { CopyCommand } from "@/components/ui/copy-command"
import { href } from "@/lib/router"
import { PRESETS } from "@/lib/theme"
import { registryItem, shadcn } from "@/lib/install-commands"
import { type ReactNode } from "react"
import { PageFrame } from "@/pages/PageFrame"
import concentric from "@/site/concentric.module.css"

const INSTALL = [
  { title: "새 프로젝트", text: "shadcn이 Vite와 Tailwind까지 만들어 줘요.", command: `${shadcn} init -t vite -b radix -p nova -y --no-monorepo -n my-app` },
  { title: "전부 받기", text: "테마와 컴포넌트, 배경 실험실을 함께 받아요. 첫 설치에는 --overwrite를 붙여요.", command: "cd my-app && npx pyospectui --overwrite" },
  { title: "실행", text: "화면을 만들면 돼요.", command: "npm run dev" },
]
function InstallCard({ title, text, command, children }: { title: ReactNode; text: string; command: string; children?: ReactNode }) {
  return (
    <div data-level="surface" className={concentric.insetEnd + " grid gap-[var(--pyo-card-gap)] rounded-md bg-surface p-[var(--pyo-card-padding)] glow"}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-sm font-medium leading-[1.5] text-text [overflow-wrap:anywhere]">{title}</h2>
        <p className="site-copy brand-copy text-text-2">{text}</p>
      </div>
      <CopyCommand command={command} />
      {children}
    </div>
  )
}
const installRegistry = registryItem("pyospect")
const POSITIONING = "pyospectui는 한국어 제품을 만드는 팀을 위한 디자인 시스템이에요. neutral 테마로 시작하고, 필요하면 브랜드 색 하나에서 나머지 색을 만들고 검사해요."
export function Install() {
  return (
    <PageFrame title="시작하기" sub="Node.js만 있으면 돼요. 새 프로젝트를 만들고, 전부 받고, 화면을 만들면 끝이에요.">
      <div className="grid gap-6">
        <p className="site-copy brand-body text-text text-pretty">{POSITIONING}</p>
        {INSTALL.map(({ title, text, command }, index) => <InstallCard key={title} title={`${index + 1}. ${title}`} text={text} command={command} />)}
        <InstallCard title="내 브랜드 색으로" text="2번 대신 써요. 규칙이 나머지 색을 만들고 대비를 검사한 뒤에 설치해요." command={'cd my-app && npx pyospectui --brand "#3366FF" --overwrite'}>
          <p className="site-copy site-prose text-text-2 text-pretty">미리 만든 프리셋 {PRESETS.length}개와 미리보기는 <a href={href("/themes")} className="site-link font-medium underline underline-offset-4">테마 페이지</a>에 있어요. 이미 설치한 프로젝트에서 이 명령을 쓰면 색 변수만 바뀌어요.</p>
        </InstallCard>
        <p className="site-copy site-prose text-text-2 text-pretty">몇 개만 고르려면 <code className="font-mono text-xs">npx pyospectui button card</code>처럼 이름을 붙여요. shadcn 명령을 그대로 쓰고 싶으면 레지스트리 주소는 <code className="font-mono text-xs">{installRegistry}</code>이에요. <a className="site-link underline underline-offset-4" href={installRegistry}>설치용 레지스트리 JSON 열기</a></p>
      </div>
    </PageFrame>
  )
}
