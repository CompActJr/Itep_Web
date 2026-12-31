import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { PillarCard } from '@/components/catalogo/indice/PillarCard'
import { SolutionsMap } from '@/components/catalogo/indice/SolutionsMap'
import { StartFromProblem } from '@/components/catalogo/indice/StartFromProblem'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHero } from '@/components/layout/PageHero'
import { SectionLink } from '@/components/layout/SectionLink'
import { buttonClass } from '@/components/ui/Button'
import { getCatalogo, getServicos, getSolucoes } from '@/lib/content'
import { metadataDaPagina } from '@/lib/seo'
import { preencher } from '@/lib/text'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  return metadataDaPagina((await getCatalogo()).seo)
}

/**
 * Índice das soluções (primeiro nível do catálogo): abre com o mapa das soluções sobre a lâmina da marca e
 * segue com um cartão por solução, nos três tons da Home, com os serviços dela. Cada serviço leva ao bloco
 * dele na página da solução. O último cartão convida quem não sabe por onde começar a ir pelo gargalo.
 */
export default async function SolucoesPage() {
  const [catalogo, solucoes, servicos] = await Promise.all([getCatalogo(), getSolucoes(), getServicos()])
  const { indice } = catalogo
  const total = servicos.length

  return (
    <>
      <PageHero
        title={indice.titulo}
        crumbs={[{ label: indice.trilha }]}
        lead={<p className="m-0">{preencher(indice.apoio, { n: total })}</p>}
        aside={<SolutionsMap solucoes={solucoes} totalDeServicos={total} textos={indice} />}
        asideOnMobile={false}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <SectionLink section="diagnostico" className={buttonClass('light', 'lg')}>
            {indice.acaoPrincipal}
            <ArrowRight className="size-[18px]" aria-hidden="true" />
          </SectionLink>
          <a href="#indice" className={buttonClass('ghost-dark', 'lg')}>
            {preencher(indice.acaoServicos, { n: total })}
          </a>
        </div>
      </PageHero>

      <section
        id="indice"
        aria-label={indice.indiceRotulo}
        className="scroll-mt-[calc(var(--nav-h)+16px)] bg-white py-[clamp(48px,6vw,96px)]"
      >
        <div className="container-site">
          <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2 xl:grid-cols-3">
            {solucoes.map((solucao, index) => (
              <PillarCard
                key={solucao.slug}
                solucao={solucao}
                servicos={servicos.filter((servico) => servico.solucao === solucao.slug)}
                index={index}
                verSolucao={indice.verSolucao}
              />
            ))}
            <li className="flex">
              <StartFromProblem textos={indice.cartao} />
            </li>
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
