import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { Squiggle } from '@/components/brand/Squiggle'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHero } from '@/components/layout/PageHero'
import { SectionLink } from '@/components/layout/SectionLink'
import { CaseList, ClientsGrid } from '@/components/portfolio/Portfolio'
import { PortfolioStats } from '@/components/portfolio/PortfolioStats'
import { Testimonials } from '@/components/portfolio/Testimonials'
import { buttonClass } from '@/components/ui/Button'
import { mapaSolucaoDoServico } from '@/lib/catalogo'
import {
  getCases,
  getClientes,
  getDepoimentos,
  getHome,
  getPortfolio,
  getServicos,
  getSite,
  getSolucoes,
} from '@/lib/content'
import { resolverMetricas } from '@/lib/metricas'
import { metadataDaPagina } from '@/lib/seo'
import { preencher } from '@/lib/text'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  return metadataDaPagina((await getPortfolio()).seo)
}

/**
 * Página Portfólio: cases completos, depoimentos e a grade "Quem confia em nossas soluções". Abre com os
 * cartões de números da Home e as logos empilhadas; os depoimentos ganham a lâmina escura da Home.
 */
export default async function PortfolioPage() {
  const [site, home, pagina, cases, depoimentos, clientes, servicos, solucoes] = await Promise.all([
    getSite(),
    getHome(),
    getPortfolio(),
    getCases(),
    getDepoimentos(),
    getClientes(),
    getServicos(),
    getSolucoes(),
  ])
  const metricas = resolverMetricas(home.prova.metricas, site.fundacao)
  const escolhidas = pagina.numeros.metricas.flatMap((slug) => metricas.filter((metrica) => metrica.slug === slug))

  return (
    <>
      <PageHero
        title={pagina.titulo}
        crumbs={[{ label: pagina.titulo }]}
        lead={<p className="m-0">{preencher(pagina.apoio, { n: clientes.length })}</p>}
        aside={<PortfolioStats clientes={clientes} metricas={escolhidas} textos={pagina.numeros} />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <SectionLink section="diagnostico" className={buttonClass('light', 'lg')}>
            {pagina.acoes.agendar}
            <ArrowRight className="size-[18px]" aria-hidden="true" />
          </SectionLink>
          <a href="#cases-lista" className={buttonClass('ghost-dark', 'lg')}>
            {pagina.acoes.verCases}
          </a>
        </div>
      </PageHero>

      <section
        id="cases-lista"
        aria-labelledby="cases-pagina-titulo"
        className="scroll-mt-[calc(var(--nav-h)+16px)] bg-[linear-gradient(180deg,#ffffff_0%,#EEF7FA_100%)] py-[clamp(56px,6vw,96px)]"
      >
        <div className="container-site flex flex-col gap-8">
          <h2 id="cases-pagina-titulo" className="display-2 title-bar m-0 text-petrol-900">
            {pagina.casesTitulo}
          </h2>
          <CaseList cases={cases} solucaoDoServico={mapaSolucaoDoServico(servicos, solucoes)} textos={pagina.caso} />
        </div>
      </section>

      <section aria-labelledby="depoimentos-pagina-titulo" className="bg-white py-[clamp(12px,2vw,28px)]">
        <div className="on-dark relative isolate mx-[clamp(8px,1.5vw,24px)] overflow-hidden rounded-[clamp(28px,3vw,48px)] bg-[linear-gradient(160deg,#0A5D80_0%,#0C3F51_72%)]">
          <div aria-hidden="true" className="itep-pattern-dark absolute inset-0 -z-10" />
          <Squiggle
            tone="dark"
            variant="curl"
            className="pointer-events-none absolute -top-10 -right-12 -z-10 w-[clamp(280px,34vw,520px)]"
          />
          <Squiggle
            tone="dark"
            variant="wave"
            className="pointer-events-none absolute -bottom-16 -left-20 -z-10 w-[clamp(280px,34vw,520px)]"
          />
          <div className="container-site flex flex-col gap-10 py-[clamp(56px,7vw,96px)]">
            <h2 id="depoimentos-pagina-titulo" className="display-2 title-bar m-0 text-white">
              {pagina.depoimentosTitulo}
            </h2>
            <Testimonials depoimentos={depoimentos} textos={pagina.depoimentos} />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="clientes-titulo"
        className="relative isolate overflow-hidden bg-paper py-[clamp(56px,6vw,96px)]"
      >
        <Squiggle
          variant="loop"
          weight={26}
          className="pointer-events-none absolute -top-12 -right-24 -z-10 w-[clamp(320px,38vw,560px)]"
        />
        <div className="container-site flex flex-col gap-8">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <p aria-hidden="true" className="font-wide m-0 text-[clamp(84px,9vw,140px)] leading-[0.8] text-azul-700">
              {clientes.length}
            </p>
            <h2 id="clientes-titulo" className="display-2 title-bar m-0 text-petrol-900">
              {pagina.clientesTitulo}
            </h2>
          </div>
          <ClientsGrid clientes={clientes} rotuloLogo={site.interface.logoDe} convite={pagina.convite} />
        </div>
      </section>

      <CtaBand />
    </>
  )
}
