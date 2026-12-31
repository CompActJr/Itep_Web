import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SolutionIcon } from '@/components/brand/IconTile'
import { DiagnosticLink } from '@/components/catalogo/DiagnosticLink'
import { OtherSolutions } from '@/components/catalogo/solucao/OtherSolutions'
import { ServiceBlocks } from '@/components/catalogo/solucao/ServiceBlocks'
import { SolutionBottlenecks } from '@/components/catalogo/solucao/SolutionBottlenecks'
import { SolutionPains } from '@/components/catalogo/solucao/SolutionPains'
import { SolutionMedallion } from '@/components/catalogo/SolutionMedallion'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHero } from '@/components/layout/PageHero'
import { buttonClass } from '@/components/ui/Button'
import { mapaGargalosDoServico } from '@/lib/catalogo'
import { getCatalogo, getGargalos, getServicosDaSolucao, getSolucaoBySlug, getSolucoes } from '@/lib/content'
import { ROTAS } from '@/lib/rotas'
import { preencher } from '@/lib/text'

export const runtime = 'nodejs'

interface PageProps {
  readonly params: Promise<{ slug: string }>
}

/** As cinco soluções saem prontas no build; uma solução nova (Fase 2) é gerada no primeiro acesso. */
export async function generateStaticParams() {
  const solucoes = await getSolucoes()
  return solucoes.map((solucao) => ({ slug: solucao.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const solucao = await getSolucaoBySlug((await params).slug)
  if (!solucao) return {}
  return { title: solucao.nome, description: solucao.resumo }
}

/**
 * Página de uma solução (segundo e último nível do catálogo): o slide "PARA EMPRESAS QUE" do portfólio, os
 * serviços da solução em blocos expansíveis (cada um com âncora própria, /solucoes/<solução>#<serviço>), os
 * gargalos que ela resolve numa linha (o painel Antes/Depois fica só na Home) e as outras soluções.
 */
export default async function SolucaoPage({ params }: PageProps) {
  const { slug } = await params
  const solucao = await getSolucaoBySlug(slug)
  if (!solucao) notFound()

  const [catalogo, solucoes, servicos, todosOsGargalos] = await Promise.all([
    getCatalogo(),
    getSolucoes(),
    getServicosDaSolucao(slug),
    getGargalos(),
  ])
  const textos = catalogo.solucao
  const gargalos = todosOsGargalos.filter((gargalo) => gargalo.solucao === slug)
  const outras = solucoes.filter((item) => item.slug !== solucao.slug)

  return (
    <>
      <PageHero
        title={solucao.nome}
        crumbs={[{ label: catalogo.indice.trilha, href: ROTAS.solucoes }, { label: solucao.nomeCurto }]}
        badge={<SolutionIcon icon={solucao.icone} className="size-14 ring-4 ring-white/15 md:size-20" />}
        lead={<p className="m-0">{solucao.resumo}</p>}
        aside={
          <SolutionMedallion
            pillar={solucao}
            serviceCount={servicos.length}
            bottlenecks={gargalos}
            servicosRotulo={textos.servicosRotulo}
          />
        }
        asideOnMobile={false}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <DiagnosticLink gargalo={gargalos[0]?.slug} className={buttonClass('light', 'lg')}>
            {textos.acaoPrincipal}
            <ArrowRight className="size-[18px]" aria-hidden="true" />
          </DiagnosticLink>
          <a href="#servicos-da-solucao" className={buttonClass('ghost-dark', 'lg')}>
            {preencher(textos.acaoServicos, { n: servicos.length })}
          </a>
        </div>
      </PageHero>

      <SolutionPains solucao={solucao} textos={textos} />

      <ServiceBlocks
        servicos={servicos}
        gargalosPorServico={mapaGargalosDoServico(servicos, todosOsGargalos)}
        gargaloDaSolucao={gargalos[0]?.slug}
        titulo={textos.servicosTitulo}
        apoio={textos.servicosApoio}
        textos={catalogo.servico}
      />

      <SolutionBottlenecks gargalos={gargalos} textos={textos} />

      <OtherSolutions solucoes={outras} titulo={textos.outrasTitulo} />

      <CtaBand />
    </>
  )
}
