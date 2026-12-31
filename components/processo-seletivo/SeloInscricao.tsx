import { cn } from '@/lib/cn'
import type { ProcessoSeletivo } from '@/lib/content/schemas'

type Situacao = ProcessoSeletivo['inscricoes']['situacao']

const PONTO: Record<Situacao, string> = {
  'em-breve': 'bg-[#F2B648]',
  abertas: 'bg-[#22A565] motion-safe:animate-pulse',
  encerradas: 'bg-cinza-400',
}

/** Selo com a situação das inscrições: o ponto colorido reforça o texto, que é quem informa. */
export function SeloInscricao({ situacao, rotulo }: { readonly situacao: Situacao; readonly rotulo: string }) {
  return (
    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-bold text-petrol-900 ring-1 ring-sky-200">
      <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', PONTO[situacao])} />
      {rotulo}
    </span>
  )
}
