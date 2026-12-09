import { ArrowUpRight } from "lucide-react"
import type { ComponentPropsWithoutRef } from "react"
import { cn } from "@/lib/utils"

const base = import.meta.env.BASE_URL
export const HELP_LINK = { label: "도움말·정책", href: "https://pyospect.com/help" } as const // taste-lint-ignore copy/punctuation
export const GITHUB = "https://github.com/pyospect/ui"
export const RESOURCES = [
  ["디자인 시스템 원칙 (DESIGN.md)", `${base}DESIGN.md`],
  ["UI 작성 규칙 (TASTE.md)", `${base}TASTE.md`],
  ["AI용 문서 색인 (llms.txt)", `${base}llms.txt`],
] as const

export function ExternalLink({ children, className, withIcon = false, ...props }: ComponentPropsWithoutRef<"a"> & { withIcon?: boolean }) {
  return (
    <a {...props} className={cn("relative", className)} target="_blank" rel="noopener noreferrer">
      {children}{withIcon && <ArrowUpRight className="size-3 shrink-0" aria-hidden />}
      <span className="sr-only"> (새 탭에서 열기)</span>
    </a>
  )
}
