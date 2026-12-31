import { ArrowUpRight, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { SolutionIcon } from '@/components/brand/IconTile'
import { cn } from '@/lib/cn'
import type { Servico, Solucao } from '@/lib/content/schemas'
import { rotaServico, rotaSolucao } from '@/lib/rotas'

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

interface PillarCardProps {
  readonly solucao: Solucao
  readonly servicos: readonly Servico[]
  readonly index: number
  readonly verSolucao: string
}

/** Cartão de uma solução no índice da página Serviços, com os serviços dela. */
export function PillarCard({ solucao, servicos, index, verSolucao }: PillarCardProps) {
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
                href={rotaServico(servico)}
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
