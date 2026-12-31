import { Clock } from 'lucide-react'
import type { ProcessoSeletivo } from '@/lib/content/schemas'
import { TituloSecao } from './TituloSecao'

interface EtapasProps {
  readonly etapas: ProcessoSeletivo['etapas']
  readonly rotuloProvisorio: string
}

export function Etapas({ etapas, rotuloProvisorio }: EtapasProps) {
  const itens = [...etapas.itens].sort((a, b) => a.ordem - b.ordem)
  return (
    <section
      id="etapas"
      aria-labelledby="ps-etapas-titulo"
      className="bg-[linear-gradient(180deg,#ffffff_0%,#EEF7FA_100%)] py-[clamp(56px,6vw,96px)]"
    >
      <div className="container-site flex flex-col gap-8">
        <TituloSecao id="ps-etapas-titulo" titulo={etapas.titulo} selo={etapas.provisorio ? rotuloProvisorio : null} />
        <div className="flex flex-col gap-4">
          <ol className="m-0 flex list-none flex-col gap-4 p-0">
            {itens.map((etapa, indice) => (
              <li
                key={etapa.slug}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4 rounded-[28px] bg-white p-[clamp(20px,3vw,32px)] shadow-[0_18px_40px_-34px_rgb(12_63_81/0.6)] ring-1 ring-sky-200 md:gap-6"
              >
                <span
                  aria-hidden="true"
                  className="font-label flex size-12 items-center justify-center rounded-full bg-petrol-900 text-sm text-white shadow-[0_0_0_6px_rgb(41_163_201/0.18)]"
                >
                  {String(indice + 1).padStart(2, '0')}
                </span>
                <div className="flex max-w-[70ch] flex-col gap-1.5">
                  <h3 className="m-0 text-[clamp(20px,2vw,24px)] leading-tight font-bold">{etapa.titulo}</h3>
                  <p className="m-0 text-[17px] leading-relaxed text-ink-700">{etapa.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          {etapas.aviso ? (
            <p className="m-0 flex items-center gap-3 rounded-[28px] border-2 border-dashed border-mist-300 p-[clamp(20px,3vw,32px)] text-[16px] font-medium text-ink-600">
              <Clock className="size-5 shrink-0 text-azul-700" aria-hidden="true" />
              {etapas.aviso}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
