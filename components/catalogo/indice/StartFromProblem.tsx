import { ArrowRight } from 'lucide-react'
import { ItepMark } from '@/components/brand/ItepMark'
import { Squiggle } from '@/components/brand/Squiggle'
import { SectionLink } from '@/components/layout/SectionLink'
import { buttonClass } from '@/components/ui/Button'
import type { Catalogo } from '@/lib/content/schemas'

/** Último cartão: para quem não se reconhece em nenhuma solução, o caminho pelo gargalo (seção da Home). */
export function StartFromProblem({ textos }: { readonly textos: Catalogo['indice']['cartao'] }) {
  return (
    <article className="on-dark relative isolate flex w-full flex-col justify-end gap-5 overflow-hidden rounded-[28px] bg-[linear-gradient(150deg,#177EAE_0%,#0C6F9B_50%,#0C3F51_100%)] p-[clamp(22px,2.4vw,32px)] text-white">
      <Squiggle
        tone="dark"
        variant="loop"
        className="pointer-events-none absolute -top-8 -right-24 -z-10 w-[clamp(280px,30vw,400px)]"
      />
      <ItepMark tone="white" className="pointer-events-none absolute -top-6 -left-8 -z-10 h-44 w-auto opacity-[0.08]" />
      <h2 className="m-0 max-w-[10ch] text-[clamp(34px,3vw,46px)] leading-[0.95] text-white">{textos.titulo}</h2>
      <p className="m-0 text-[17px] leading-snug text-sky-100">{textos.apoio}</p>
      <SectionLink section="gargalos" className={buttonClass('light', 'lg', 'w-fit')}>
        {textos.acao}
        <ArrowRight className="size-[18px]" aria-hidden="true" />
      </SectionLink>
    </article>
  )
}
