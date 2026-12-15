import { PencilLine } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Selo de conteúdo provisório (`provisorio: true` no JSON): deixa visível, para quem revisa o site, o que
 * ainda não foi aprovado pela ITEP Jr. Some sozinho quando o campo vira `false`.
 */
export function ProvisionalBadge({ label, className }: { readonly label: string; readonly className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full bg-[#FFF4E5] px-3 py-1 text-xs font-semibold text-alert ring-1 ring-[#F5C9A8]',
        className,
      )}
    >
      <PencilLine className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
