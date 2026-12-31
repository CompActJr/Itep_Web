import { GraduationCap, HeartHandshake, type LucideIcon, Sparkles, Ticket } from 'lucide-react'
import type { ProcessoSeletivo } from '@/lib/content/schemas'
import { TituloSecao } from './TituloSecao'

const ICONES: Record<ProcessoSeletivo['condicoes']['itens'][number]['icone'], LucideIcon> = {
  gratuito: Ticket,
  cursos: GraduationCap,
  requisitos: Sparkles,
  suporte: HeartHandshake,
}

interface CondicoesProps {
  readonly condicoes: ProcessoSeletivo['condicoes']
  readonly rotuloProvisorio: string
}

export function Condicoes({ condicoes, rotuloProvisorio }: CondicoesProps) {
  const itens = [...condicoes.itens].sort((a, b) => a.ordem - b.ordem)
  return (
    <section aria-labelledby="ps-condicoes-titulo" className="bg-white py-[clamp(56px,6vw,96px)]">
      <div className="container-site flex flex-col gap-8">
        <TituloSecao
          id="ps-condicoes-titulo"
          titulo={condicoes.titulo}
          selo={condicoes.provisorio ? rotuloProvisorio : null}
        />
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {itens.map((item) => {
            const Icone = ICONES[item.icone]
            return (
              <li
                key={item.slug}
                className="flex flex-col gap-4 rounded-[24px] bg-white p-6 shadow-[0_18px_40px_-34px_rgb(12_63_81/0.6)] ring-1 ring-sky-200"
              >
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#177EAE,#0C6F9B)] text-white"
                >
                  <Icone className="size-6" strokeWidth={1.6} />
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="m-0 text-lg leading-tight font-bold">{item.titulo}</h3>
                  <p className="m-0 text-[15px] leading-snug text-ink-600">{item.texto}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
