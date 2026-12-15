import { ArrowRight, ArrowUpRight, Info } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SolutionIcon } from '@/components/brand/IconTile'
import { Squiggle } from '@/components/brand/Squiggle'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHero } from '@/components/layout/PageHero'
import { SolutionMedallion } from '@/components/paginas/SolutionMedallion'
import { DiagnosticLink } from '@/components/solucao/DiagnosticLink'
import { PracticeSheet } from '@/components/solucao/PracticeSheet'
import { buttonClass } from '@/components/ui/Button'
import { RichText } from '@/components/ui/RichText'
import { mapaNomesDosServicos } from '@/lib/catalogo'
import {
  getCatalogo,
  getGargalosDaSolucao,
  getGargalosDoServico,
  getHome,
  getServicoBySlug,
  getServicos,
  getServicosDaSolucao,
  getSolucaoBySlug,
} from '@/lib/content'
import { ROTAS, rotaServico, rotaSolucao } from '@/lib/rotas'

export const runtime = 'nodejs'

interface PageProps {
  readonly params: Promise<{ slug: string }>
}

/** Os 19 serviços saem prontos no build; um serviço novo (Fase 2) é gerado no primeiro acesso. */
export async function generateStaticParams() {
  const servicos = await getServicos()
  return servicos.map((servico) => ({ slug: servico.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const servico = await getServicoBySlug((await params).slug)
  if (!servico) return {}
  return { title: servico.nome, description: `${servico.resumo} ${servico.ferramentas}` }
}

/**
 * Template único das páginas de serviço. Segue a página da solução: abertura com o medalhão da solução,
 * as ferramentas do portfólio em destaque, os gargalos que o serviço ajuda a resolver (painel Antes/Depois
 * da Home) e os outros serviços da mesma solução. A descrição completa entra em servicos.json (`descricao`);
 * enquanto ela não existe, aparece o aviso de catalogo.json (`servico.descricaoPendente`).
 */
export default async function ServicoPage({ params }: PageProps) {
  const { slug } = await params
  const servico = await getServicoBySlug(slug)
  if (!servico) notFound()
  const solucao = await getSolucaoBySlug(servico.solucao)
  if (!solucao) notFound()

  const [catalogo, home, todosOsServicos, irmaos, gargalos, gargalosDaSolucao] = await Promise.all([
    getCatalogo(),
    getHome(),
    getServicos(),
    getServicosDaSolucao(solucao.slug),
    getGargalosDoServico(servico.slug),
    getGargalosDaSolucao(solucao.slug),
  ])
  const textos = catalogo.servico
  const outros = irmaos.filter((item) => item.slug !== servico.slug)
  const posicao = irmaos.findIndex((item) => item.slug === servico.slug) + 1
  const paragrafos = servico.descricao?.split(/\n{2,}/).filter((paragrafo) => paragrafo.trim().length > 0) ?? []

  return (
    <>
      <PageHero
        title={servico.nome}
        crumbs={[
          { label: textos.trilhaServicos, href: ROTAS.servicos },
          { label: solucao.nomeCurto, href: rotaSolucao(solucao.slug) },
          { label: servico.nome },
        ]}
        badge={<SolutionIcon icon={solucao.icone} className="size-14 ring-4 ring-white/15 md:size-20" />}
        lead={<p className="m-0">{servico.resumo}</p>}
        aside={
          <SolutionMedallion
            pillar={solucao}
            serviceCount={irmaos.length}
            bottlenecks={gargalos}
            servicosRotulo={catalogo.solucao.servicosRotulo}
          />
        }
        asideOnMobile={false}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <DiagnosticLink
            gargalo={gargalos[0]?.slug ?? gargalosDaSolucao[0]?.slug}
            className={buttonClass('light', 'lg')}
          >
            {textos.acaoPrincipal}
            <ArrowRight className="size-[18px]" aria-hidden="true" />
          </DiagnosticLink>
          <Link href={rotaSolucao(solucao.slug)} className={buttonClass('ghost-dark', 'lg')}>
            {textos.acaoSolucao}
          </Link>
        </div>
      </PageHero>

      <section
        aria-labelledby="ferramentas-titulo"
        className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#EEF7FA_100%)] py-[clamp(56px,6vw,96px)]"
      >
        <Squiggle
          variant="wave"
          weight={26}
          className="pointer-events-none absolute -top-16 -right-24 -z-10 w-[clamp(320px,38vw,560px)]"
        />
        <div className="container-site grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col items-start gap-5 lg:col-span-5">
            <h2 id="ferramentas-titulo" className="display-2 title-bar m-0 text-petrol-900">
              {textos.ferramentasTitulo}
            </h2>
            <p className="m-0 max-w-[36ch] text-lg text-ink-600">{textos.ferramentasApoio}</p>
            <Link
              href={rotaSolucao(solucao.slug)}
              className="group flex items-center gap-3 rounded-[20px] bg-white p-3 pr-4 shadow-[0_18px_40px_-34px_rgb(12_63_81/0.6)] ring-1 ring-sky-200 transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-sky-50"
            >
              <SolutionIcon icon={solucao.icone} className="size-11" />
              <span className="flex flex-col">
                <span className="text-[13px] font-medium text-ink-600">{textos.parteDe}</span>
                <span className="text-[15px] leading-snug font-semibold text-petrol-900">{solucao.nome}</span>
              </span>
              <ArrowUpRight
                className="ml-2 size-4 shrink-0 text-azul-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="relative overflow-hidden rounded-[28px] bg-white p-[clamp(22px,3vw,36px)] shadow-[0_30px_60px_-40px_rgb(12_63_81/0.6)] ring-1 ring-sky-200">
              {posicao > 0 ? (
                <span
                  aria-hidden="true"
                  className="font-wide pointer-events-none absolute -top-4 right-4 text-[clamp(110px,10vw,150px)] leading-none text-sky-100"
                >
                  {String(posicao).padStart(2, '0')}
                </span>
              ) : null}
              <p className="fade-band relative m-0 mr-20 rounded-l-md px-3 py-2 text-lg leading-snug font-bold text-petrol-900">
                {servico.nome}
              </p>
              <p className="relative m-0 mt-4 px-3 text-[17px] leading-relaxed text-azul-800">{servico.ferramentas}</p>
            </div>

            {paragrafos.length > 0 ? (
              <div className="flex flex-col gap-4 rounded-[24px] bg-white p-[clamp(22px,3vw,32px)] text-[17px] leading-relaxed text-ink-700 ring-1 ring-line">
                {paragrafos.map((paragrafo) => (
                  <p key={paragrafo} className="m-0">
                    <RichText text={paragrafo} strongClassName="font-bold text-petrol-900" />
                  </p>
                ))}
              </div>
            ) : (
              <p className="m-0 flex items-start gap-3 rounded-[24px] border-2 border-dashed border-azul-400/50 bg-sky-50 p-5 text-[15px] leading-relaxed text-ink-700">
                <Info className="mt-0.5 size-5 shrink-0 text-azul-700" aria-hidden="true" />
                {textos.descricaoPendente}
              </p>
            )}
          </div>
        </div>
      </section>

      {gargalos.length > 0 ? (
        <PracticeSheet
          gargalos={gargalos}
          titulo={textos.gargalosTitulo}
          resolver={textos.resolver}
          painel={home.gargalos.painel}
          nomesDosServicos={mapaNomesDosServicos(todosOsServicos)}
        />
      ) : null}

      {outros.length > 0 ? (
        <section
          id="servicos-da-solucao"
          aria-labelledby="outros-titulo"
          className="relative isolate scroll-mt-[calc(var(--nav-h)+16px)] overflow-hidden bg-paper py-[clamp(56px,6vw,96px)]"
        >
          <Squiggle
            variant="loop"
            weight={26}
            className="pointer-events-none absolute -top-10 -right-28 -z-10 w-[clamp(320px,38vw,580px)]"
          />
          <div className="container-site flex flex-col gap-8">
            <h2 id="outros-titulo" className="display-2 title-bar m-0 text-petrol-900">
              {textos.outrosTitulo}
            </h2>
            <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2 lg:grid-cols-3">
              {outros.map((item) => (
                <li key={item.slug} className="flex">
                  <Link
                    href={rotaServico(item.slug)}
                    className="group flex w-full flex-col gap-3 rounded-[24px] bg-white p-5 ring-1 ring-line transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-32px_rgb(12_63_81/0.6)] md:p-6"
                  >
                    <span className="fade-band flex items-center justify-between gap-3 rounded-l-md px-3 py-2 text-[17px] leading-snug font-bold text-petrol-900">
                      {item.nome}
                      <ArrowUpRight
                        className="size-4 shrink-0 text-azul-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="px-3 text-[15px] leading-relaxed text-azul-800">{item.resumo}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  )
}
