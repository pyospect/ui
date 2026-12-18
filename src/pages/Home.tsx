import { CopyCommand } from "@/components/ui/copy-command"
import { href } from "@/lib/router"

export function Home() {
  return (
    <main className="mx-auto grid max-w-[1160px] gap-6 px-4 pb-14 sm:px-6">
      <header className="grid justify-items-center gap-7 section-space px-6 text-center sm:px-12">
        <h1 className="site-heading brand-heading font-medium">pyospectui</h1>
        <CopyCommand command="npx pyospectui" size="lg" className="mt-2 w-full max-w-[400px]" />
        <div className="site-copy flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          <a className="site-link underline underline-offset-4" href={href("/components")}>컴포넌트</a>
          <a className="site-link underline underline-offset-4" href={href("/ai")}>AI 협업 패턴</a>
        </div>
      </header>

    </main>
  )
}
