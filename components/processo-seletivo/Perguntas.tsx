import { ChevronDown } from 'lucide-react'
import type { ProcessoSeletivo } from '@/lib/content/schemas'
import { TituloSecao } from './TituloSecao'

interface PerguntasProps {
  readonly perguntas: ProcessoSeletivo['perguntas']
  readonly rotuloProvisorio: string
}

/** Perguntas em <details>: abrem e fecham sem JavaScript e funcionam pelo teclado. */
export function Perguntas({ perguntas, rotuloProvisorio }: PerguntasProps) {
  const itens = [...perguntas.itens].sort((a, b) => a.ordem - b.ordem)
  return (
    <section aria-labelledby="ps-perguntas-titulo" className="bg-white py-[clamp(56px,6vw,96px)]">
      <div className="container-site grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
        <TituloSecao
          id="ps-perguntas-titulo"
          titulo={perguntas.titulo}
          selo={perguntas.provisorio ? rotuloProvisorio : null}
        />
        <div className="flex flex-col gap-3">
          {itens.map((item) => (
            <details key={item.slug} className="group rounded-[24px] bg-sky-50 ring-1 ring-sky-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-[24px] px-6 py-5 text-[17px] font-bold [&::-webkit-details-marker]:hidden">
                {item.pergunta}
                <ChevronDown
                  className="size-5 shrink-0 text-azul-700 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="m-0 px-6 pb-6 text-[16px] leading-relaxed text-ink-700">{item.resposta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
