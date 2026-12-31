import { ProvisionalBadge } from '@/components/ui/ProvisionalBadge'
import { cn } from '@/lib/cn'

interface TituloSecaoProps {
  readonly id: string
  readonly titulo: string
  /** Rótulo do selo quando a seção é provisória (null = seção aprovada). */
  readonly selo: string | null
  readonly escuro?: boolean
}

export function TituloSecao({ id, titulo, selo, escuro = false }: TituloSecaoProps) {
  return (
    <div className="flex flex-col items-start gap-3">
      <h2 id={id} className={cn('display-2 title-bar m-0', escuro ? 'text-white' : 'text-petrol-900')}>
        {titulo}
      </h2>
      {selo ? <ProvisionalBadge label={selo} /> : null}
    </div>
  )
}
