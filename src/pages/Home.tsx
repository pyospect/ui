import { CopyCommand } from "@/components/ui/copy-command"
import { href } from "@/lib/router"

export function Home() {
  return (
    <main className="mx-auto grid max-w-[1160px] gap-6 px-4 pb-14 sm:px-6">
      <header className="grid justify-items-center gap-7 section-space px-6 text-center sm:px-12">
        <h1 className="site-heading brand-heading font-medium">pyospectui</h1>
        <div className="site-copy brand-body grid gap-4 text-text-2">
          <p>한국어 제품을 위한 디자인 시스템이에요. 화면의 여백, 한국어 문장, 사람과 AI가 함께 쓰는 인터페이스의 기준을 컴포넌트에 담았어요.</p>
          <p>설치 명령 한 줄로 시작하고, 테마에서 브랜드 색을 바꿔 보세요.</p>
        </div>
        <CopyCommand command="npx pyospectui" size="lg" className="mt-2 w-full max-w-[400px]" />
        <div className="site-copy flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          <a className="site-link underline underline-offset-4" href={href("/components")}>컴포넌트 살펴보기</a>
          <a className="site-link underline underline-offset-4" href={href("/ai")}>AI 협업 패턴 보기</a>
        </div>
      </header>

    </main>
  )
}
