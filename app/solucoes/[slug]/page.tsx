import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SolutionIcon } from '@/components/brand/IconTile'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHero } from '@/components/layout/PageHero'
import { SolutionMedallion } from '@/components/paginas/SolutionMedallion'
import { DiagnosticLink } from '@/components/solucao/DiagnosticLink'
import { PracticeSheet } from '@/components/solucao/PracticeSheet'
import { ServiceCards } from '@/components/solucao/ServiceCards'
import { SolutionPains } from '@/components/solucao/SolutionPains'
import { buttonClass } from '@/components/ui/Button'
import { mapaNomesDosServicos } from '@/lib/catalogo'
import {
  getCatalogo,
  getGargalosDaSolucao,
  getHome,
  getServicos,
  getServicosDaSolucao,
  getSolucaoBySlug,
  getSolucoes,
} from '@/lib/content'
import { ROTAS, rotaSolucao } from '@/lib/rotas'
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
 * Página de uma solução: o slide "PARA EMPRESAS QUE" + "SERVIÇOS" do portfólio, os gargalos da Home que ela
 * resolve (com atalho para o formulário já preenchido) e as outras soluções.
 * Abre com o medalhão da solução sobre a lâmina da marca; o "O que muda na prática" usa o painel da Home.
 */
export default async function SolucaoPage({ params }: PageProps) {
  const { slug } = await params
  const solucao = await getSolucaoBySlug(slug)
  if (!solucao) notFound()

  const [catalogo, home, solucoes, todosOsServicos, servicos, gargalos] = await Promise.all([
    getCatalogo(),
    getHome(),
    getSolucoes(),
    getServicos(),
    getServicosDaSolucao(slug),
    getGargalosDaSolucao(slug),
  ])
  const textos = catalogo.solucao
  const outras = solucoes.filter((item) => item.slug !== solucao.slug)

  return (
    <>
      <PageHero
        title={solucao.nome}
        crumbs={[{ label: catalogo.servico.trilhaServicos, href: ROTAS.servicos }, { label: solucao.nomeCurto }]}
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

      <ServiceCards
        servicos={servicos}
        titulo={textos.servicosTitulo}
        verFerramentas={textos.verFerramentas}
        verServico={textos.verServico}
      />

      {gargalos.length > 0 ? (
        <PracticeSheet
          gargalos={gargalos}
          titulo={textos.mudaTitulo}
          apoio={textos.mudaApoio}
          resolver={textos.resolver}
          painel={home.gargalos.painel}
          nomesDosServicos={mapaNomesDosServicos(todosOsServicos)}
        />
      ) : null}

      <section aria-labelledby="outras-titulo" className="bg-white py-[clamp(48px,5vw,80px)]">
        <div className="container-site flex flex-col gap-5">
          <h2 id="outras-titulo" className="m-0 font-sans text-sm font-bold tracking-[0.08em] text-ink-600 uppercase">
            {textos.outrasTitulo}
          </h2>
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {outras.map((item) => (
              <li key={item.slug} className="flex">
                <Link
                  href={rotaSolucao(item.slug)}
                  className="group flex w-full items-center gap-3 rounded-[20px] bg-paper p-3 pr-4 transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-sky-100"
                >
                  <SolutionIcon icon={item.icone} className="size-11" />
                  <span className="flex-1 text-[15px] leading-snug font-semibold text-petrol-900">{item.nome}</span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-azul-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
