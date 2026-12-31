import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Squiggle } from '@/components/brand/Squiggle'
import { HERO_GRADIENT } from '@/components/layout/heroGradient'
import { buttonClass } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { ProcessoSeletivo } from '@/lib/content/schemas'
import { ROTAS } from '@/lib/rotas'
import { TituloSecao } from './TituloSecao'

interface MotivosProps {
  readonly motivos: ProcessoSeletivo['motivos']
  readonly acaoValores: string
  readonly rotuloProvisorio: string
}

/** Lâmina escura da marca, como a dos valores no Quem somos. */
export function Motivos({ motivos, acaoValores, rotuloProvisorio }: MotivosProps) {
  const itens = [...motivos.itens].sort((a, b) => a.ordem - b.ordem)
  return (
    <section aria-labelledby="ps-motivos-titulo" className="bg-white">
      <div
        className={cn(
          'on-dark relative isolate mx-[clamp(8px,1.5vw,24px)] overflow-hidden rounded-[clamp(28px,3vw,48px)] py-[clamp(48px,6vw,88px)] text-white',
          HERO_GRADIENT,
        )}
      >
        <div aria-hidden="true" className="itep-pattern-dark absolute inset-0 -z-10" />
        <Squiggle
          tone="dark"
          variant="loop"
          weight={26}
          className="pointer-events-none absolute -top-10 -right-20 -z-10 w-[clamp(300px,36vw,560px)]"
        />
        <div className="container-site flex flex-col gap-8">
          <TituloSecao
            id="ps-motivos-titulo"
            titulo={motivos.titulo}
            selo={motivos.provisorio ? rotuloProvisorio : null}
            escuro
          />
          <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
            {itens.map((item) => (
              <li key={item.slug} className="flex flex-col gap-3 rounded-[24px] bg-white/8 p-6 ring-1 ring-white/15">
                <h3 className="font-wide m-0 text-[clamp(30px,3vw,40px)] leading-none uppercase">{item.titulo}</h3>
                <p className="m-0 text-[16px] leading-relaxed text-white">{item.texto}</p>
              </li>
            ))}
          </ul>
          <Link href={`${ROTAS.quemSomos}#valores`} className={buttonClass('ghost-dark', 'lg', 'w-fit')}>
            {acaoValores}
            <ArrowRight className="size-[18px]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
