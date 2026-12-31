import { CalendarDays } from 'lucide-react'
import { ItepMark } from '@/components/brand/ItepMark'
import type { ProcessoSeletivo } from '@/lib/content/schemas'
import { ContagemRegressiva } from './ContagemRegressiva'
import { SeloInscricao } from './SeloInscricao'

/** Cartão da abertura: situação das inscrições e período, o que o estudante procura primeiro. */
export function CartaoInscricoes({ inscricoes }: { readonly inscricoes: ProcessoSeletivo['inscricoes'] }) {
  const estado = inscricoes.estados[inscricoes.situacao]
  return (
    <div className="relative isolate mx-auto flex w-full max-w-[460px] flex-col gap-5 overflow-hidden rounded-[32px] bg-sky-50 p-[clamp(22px,3vw,36px)] text-petrol-900 shadow-[0_44px_90px_-40px_rgb(0_0_0/0.75)] ring-8 ring-white/15">
      <ItepMark className="pointer-events-none absolute -right-8 -bottom-10 -z-10 h-44 w-auto opacity-[0.08]" />
      <SeloInscricao situacao={inscricoes.situacao} rotulo={estado.selo} />
      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-[clamp(34px,3.4vw,48px)] leading-[0.95]">{estado.titulo}</h2>
        <p className="m-0 text-[16px] leading-relaxed text-ink-700">{estado.texto}</p>
      </div>
      <div className="flex items-center gap-4 rounded-[20px] bg-white p-4 ring-1 ring-sky-200">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#177EAE,#0C6F9B)] text-white"
        >
          <CalendarDays className="size-5" />
        </span>
        <p className="m-0 flex flex-col">
          <span className="text-sm text-ink-600">{inscricoes.rotuloPeriodo}</span>
          <span className="font-wide text-[30px] leading-none">{inscricoes.periodo ?? inscricoes.periodoPendente}</span>
        </p>
      </div>
      {inscricoes.situacao === 'abertas' && inscricoes.encerramento ? (
        <ContagemRegressiva encerramento={inscricoes.encerramento} textos={inscricoes.contagem} />
      ) : null}
    </div>
  )
}
