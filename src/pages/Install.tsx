import { CopyCommand } from "@/components/ui/copy-command"
import { href } from "@/lib/router"
import { registryItem, shadcn } from "@/lib/install-commands"
import { type ReactNode } from "react"
import { PageFrame } from "@/pages/PageFrame"
import concentric from "@/site/concentric.module.css"

const INSTALL = [
  { title: "새 프로젝트", command: `${shadcn} init -t vite -b radix -p nova -y --no-monorepo -n my-app` },
  { title: "전부 받기", command: "cd my-app && npx pyospectui --overwrite" },
  { title: "실행", command: "npm run dev" },
]
function InstallCard({ title, command, children }: { title: ReactNode; command: string; children?: ReactNode }) {
  return (
    <div data-level="surface" className={concentric.insetEnd + " grid gap-[var(--pyo-card-gap)] rounded-md bg-surface p-[var(--pyo-card-padding)] glow"}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-sm font-medium leading-[1.5] text-text [overflow-wrap:anywhere]">{title}</h2>
      </div>
      <CopyCommand command={command} />
      {children}
    </div>
  )
}
const installRegistry = registryItem("pyospect")
export function Install() {
  return (
    <PageFrame title="시작하기">
      <div className="grid gap-6">
        {INSTALL.map(({ title, command }, index) => <InstallCard key={title} title={`${index + 1}. ${title}`} command={command} />)}
        <InstallCard title="내 브랜드 색으로" command={'cd my-app && npx pyospectui --brand "#3366FF" --overwrite'}>
          <a href={href("/themes")} className="site-link w-fit text-sm underline underline-offset-4">테마 만들기</a>
        </InstallCard>
        <InstallCard title="선택 설치 예시" command="npx pyospectui button card" />
        <a className="site-link w-fit text-sm underline underline-offset-4" href={installRegistry}>shadcn 설치용 레지스트리 JSON</a>
      </div>
    </PageFrame>
  )
}
