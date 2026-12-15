import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { SolutionIcon } from '@/components/brand/IconTile'
import { ItepMark } from '@/components/brand/ItepMark'
import { Squiggle } from '@/components/brand/Squiggle'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHero } from '@/components/layout/PageHero'
import { SectionLink } from '@/components/layout/SectionLink'
import { SolutionsMap } from '@/components/paginas/SolutionsMap'
import { buttonClass } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { getCatalogo, getServicos, getSolucoes } from '@/lib/content'
import type { Catalogo, Servico, Solucao } from '@/lib/content/schemas'
import { rotaServico, rotaSolucao } from '@/lib/rotas'
import { metadataDaPagina } from '@/lib/seo'
import { preencher } from '@/lib/text'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  return metadataDaPagina((await getCatalogo()).seo)
}

type Tone = 'petrol' | 'white' | 'sky'

/** Os três tons dos cartões de números da Home, alternados em xadrez pela ordem das soluções. */
const TONE_ORDER: readonly Tone[] = ['petrol', 'white', 'sky', 'white', 'petrol']

const TONES: Record<
  Tone,
  {
    readonly card: string
    readonly title: string
    readonly text: string
    readonly link: string
    readonly index: string
    readonly rule: string
  }
> = {
  petrol: {
    card: 'on-dark itep-pattern-dark bg-petrol-900 text-white shadow-[0_30px_60px_-30px_rgb(12_63_81/0.7)]',
    title: 'text-white',
    text: 'text-mist-300',
    link: 'text-white hover:text-sky-300',
    index: 'text-white/8',
    rule: 'border-white/15',
  },
  white: {
    card: 'bg-white ring-1 ring-line',
    title: 'text-petrol-900',
    text: 'text-ink-600',
    link: 'text-petrol-900 hover:text-azul-800',
    index: 'text-sky-100',
    rule: 'border-line',
  },
  sky: {
    card: 'bg-sky-100 ring-1 ring-sky-200',
    title: 'text-petrol-900',
    text: 'text-ink-600',
    link: 'text-petrol-900 hover:text-azul-800',
    index: 'text-white',
    rule: 'border-sky-200',
  },
}

/**
 * Página Serviços: abre com o mapa das soluções sobre a lâmina da marca e segue com o índice em cartões nos
 * três tons da Home. O último cartão convida quem não sabe por onde começar a ir pelo gargalo.
 */
export default async function ServicosPage() {
  const [catalogo, solucoes, servicos] = await Promise.all([getCatalogo(), getSolucoes(), getServicos()])
  const { indice } = catalogo
  const total = servicos.length

  return (
    <>
      <PageHero
        title={indice.titulo}
        crumbs={[{ label: catalogo.servico.trilhaServicos }]}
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

interface PillarCardProps {
  readonly solucao: Solucao
  readonly servicos: readonly Servico[]
  readonly index: number
  readonly verSolucao: string
}

function PillarCard({ solucao, servicos, index, verSolucao }: PillarCardProps) {
  const tone = TONES[TONE_ORDER[index % TONE_ORDER.length] ?? 'white']
  return (
    <li className="flex">
      <article
        className={cn(
          'group relative flex w-full flex-col gap-5 overflow-hidden rounded-[28px] p-[clamp(22px,2.4vw,32px)] transition-transform duration-300 ease-out hover:-translate-y-1',
          tone.card,
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'font-wide pointer-events-none absolute -top-4 right-4 text-[clamp(110px,10vw,150px)] leading-none transition-transform duration-500 group-hover:-translate-y-1',
            tone.index,
          )}
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <Link href={rotaSolucao(solucao.slug)} className="relative flex flex-col gap-4 rounded-2xl">
          <SolutionIcon icon={solucao.icone} className="size-14 shadow-[0_12px_26px_-12px_rgb(12_63_81/0.7)]" />
          <h2 className={cn('m-0 max-w-[12ch] text-[clamp(30px,2.6vw,38px)] leading-[0.95]', tone.title)}>
            {solucao.nome}
          </h2>
        </Link>
        <p className={cn('relative m-0 text-[15px] leading-snug', tone.text)}>{solucao.resumo}</p>
        <ul className={cn('relative m-0 flex list-none flex-col border-t p-0 pt-3', tone.rule)}>
          {servicos.map((servico) => (
            <li key={servico.slug}>
              <Link
                href={rotaServico(servico.slug)}
                className={cn(
                  'flex items-start gap-2 py-1.5 text-[15px] leading-snug font-medium transition-colors pointer-coarse:py-2.5',
                  tone.link,
                )}
              >
                <ChevronRight className="mt-0.5 size-4 shrink-0 opacity-70" aria-hidden="true" />
                {servico.nome}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href={rotaSolucao(solucao.slug)}
          className={cn('relative mt-auto inline-flex min-h-11 w-fit items-center gap-2 font-semibold', tone.link)}
        >
          {verSolucao}
          <ArrowUpRight className="size-4" aria-hidden="true" />
          <span className="sr-only">: {solucao.nome}</span>
        </Link>
      </article>
    </li>
  )
}

/** Último cartão: para quem não se reconhece em nenhuma solução, o caminho pelo gargalo (seção da Home). */
function StartFromProblem({ textos }: { readonly textos: Catalogo['indice']['cartao'] }) {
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
