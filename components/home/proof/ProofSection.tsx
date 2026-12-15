'use client'

import { animate, motion, type MotionValue, useInView, useMotionValue, useTransform } from 'framer-motion'
import { type ComponentType, type ReactNode, useEffect, useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/cn'
import type { Cliente } from '@/lib/content/schemas'
import type { MetricaResolvida } from '@/lib/metricas'
import { type HeroLayout, REVEAL_TIMING, revealFrame, toAnimation } from '../hero/heroTimeline'
import { sampleKeyframes, type ScrollTrack } from '../hero/scrollDriven'
import { ClientsMarquee } from './ClientsMarquee'
import { InteriorVisual, ProjectsVisual, SatisfactionVisual, TimelineVisual, type VisualProps } from './MetricVisuals'

/** Como o palco do Hero revela os indicadores: pelo motion value (Framer Motion) ou pela trilha de rolagem (compositor). */
export type StageReveal =
  | { readonly active: boolean; readonly layout: HeroLayout; readonly source: MotionValue<number> }
  | { readonly active: boolean; readonly layout: HeroLayout; readonly track: ScrollTrack }

/** Números e clientes da Home (content/home.json, prova), já resolvidos no servidor. */
export interface ProvaDados {
  readonly titulo: string
  readonly tituloSemClientes: string
  readonly clientesTitulo: string
  readonly metricas: readonly MetricaResolvida[]
  readonly clientes: readonly Cliente[]
  /** "Logo {nome}" (content/site.json, interface.logoDe). */
  readonly rotuloLogo: string
}

interface ProofSectionProps {
  readonly dados: ProvaDados
  /**
   * `stage`: dentro do palco do Hero (desktop e tablet).
   * `overlap`: celular. No fluxo da página, mas sobe por cima do fim do Hero e aparece dentro da abertura
   *   da cortina, então não existe uma tela branca entre a cortina e os números.
   * `flow`: estático no fluxo (movimento reduzido).
   */
  readonly variant: 'stage' | 'overlap' | 'flow'
  readonly stage?: StageReveal
  /** `false` mostra só os números (página Quem somos); o carrossel de clientes fica na Home e no Portfólio. */
  readonly showClients?: boolean
}

/** A abertura nasce no centro, então as colunas centrais aparecem antes. */
const REVEAL_ORDER = [1, 0, 0, 1] as const

type Tone = 'paper' | 'petrol' | 'sky'

interface MetricStyle {
  readonly tone: Tone
  readonly Visual: ComponentType<VisualProps>
}

/** Cada indicador ganha um desenho do próprio número; "+220" é o destaque em petróleo (o tom escuro do manual). */
const METRIC_STYLES: Record<MetricaResolvida['visual'], MetricStyle> = {
  'linha-do-tempo': { tone: 'paper', Visual: TimelineVisual },
  projetos: { tone: 'petrol', Visual: ProjectsVisual },
  satisfacao: { tone: 'sky', Visual: SatisfactionVisual },
  interior: { tone: 'paper', Visual: InteriorVisual },
}

const TONES: Record<
  Tone,
  { readonly card: string; readonly label: string; readonly accent: string; readonly number: string }
> = {
  paper: {
    card: 'bg-white ring-1 ring-line',
    label: 'text-ink-600',
    accent: 'text-azul-700',
    number: 'text-petrol-900',
  },
  petrol: {
    card: 'on-dark itep-pattern-dark bg-petrol-900 shadow-[0_30px_60px_-30px_rgb(12_63_81/0.7)]',
    label: 'text-mist-300',
    accent: 'text-sky-300',
    number: 'text-white',
  },
  sky: {
    card: 'bg-sky-100 ring-1 ring-sky-200',
    label: 'text-ink-600',
    accent: 'text-azul-700',
    number: 'text-petrol-900',
  },
}

export function ProofSection({ dados, variant, stage, showClients = true }: ProofSectionProps) {
  const isStage = variant === 'stage'
  const listRef = useRef<HTMLUListElement>(null)
  const inView = useInView(listRef, { once: true, amount: 0.35 })
  const active = stage ? stage.active : inView
  const timing = REVEAL_TIMING[stage?.layout ?? 'stage']

  return (
    <section
      id={showClients ? 'prova' : 'numeros'}
      aria-labelledby="prova-titulo"
      className={cn(
        'flex flex-col',
        isStage && 'absolute inset-0 justify-center gap-[clamp(20px,4.5svh,56px)] pt-[var(--nav-h)]',
        variant === 'overlap' && 'hero-proof-overlap relative z-[4] gap-10 pb-14',
        variant === 'overlap' && !active && 'pointer-events-none',
        variant === 'flow' && 'gap-12 bg-white pt-10 pb-14 md:gap-14 md:py-20',
      )}
    >
      <h2 id="prova-titulo" className="sr-only">
        {showClients ? dados.titulo : dados.tituloSemClientes}
      </h2>

      {/* No fluxo (Quem somos, movimento reduzido) os números grandes só cabem em quatro colunas a partir de 1024px */}
      <ul
        ref={listRef}
        className={cn(
          'container-site my-0 grid list-none grid-cols-2 gap-2.5 md:gap-4',
          variant === 'flow' ? 'lg:grid-cols-4' : 'md:grid-cols-4',
        )}
      >
        {dados.metricas.map((metric, index) => {
          const card = <MetricCard metric={metric} active={active} animateCount={Boolean(stage)} />
          const start = timing.start + (REVEAL_ORDER[index] ?? 0) * timing.step + index * timing.stagger
          if (stage) {
            return (
              <StageItem key={metric.slug} stage={stage} start={start} span={timing.span} lift={timing.lift} as="li">
                {card}
              </StageItem>
            )
          }
          return (
            <li key={metric.slug} className="flex">
              {card}
            </li>
          )
        })}
      </ul>

      {!showClients ? null : stage ? (
        <StageItem stage={stage} start={timing.blockStart} span={timing.blockSpan} lift={timing.lift + 4} as="div">
          <ClientsMarquee
            titulo={dados.clientesTitulo}
            clientes={dados.clientes}
            rotuloLogo={dados.rotuloLogo}
            paused={!active}
          />
        </StageItem>
      ) : (
        <ClientsMarquee titulo={dados.clientesTitulo} clientes={dados.clientes} rotuloLogo={dados.rotuloLogo} />
      )}
    </section>
  )
}

interface StageItemProps {
  readonly stage: StageReveal
  readonly start: number
  readonly span: number
  readonly lift: number
  readonly as: 'li' | 'div'
  readonly children: ReactNode
}

/** Entrada de um bloco dentro do palco do Hero, pelo motor que o Hero estiver usando. */
function StageItem(props: StageItemProps) {
  return 'source' in props.stage ? (
    <MotionStageItem {...props} source={props.stage.source} />
  ) : (
    <ScrollStageItem {...props} />
  )
}

function MotionStageItem({
  source,
  start,
  span,
  lift,
  as,
  children,
}: StageItemProps & { readonly source: MotionValue<number> }) {
  const opacity = useTransform(source, (v) => revealFrame(v, start, span, lift).opacity)
  const y = useTransform(opacity, (o) => (1 - o) * lift)
  const Tag = as === 'li' ? motion.li : motion.div
  return (
    <Tag className={as === 'li' ? 'flex' : undefined} style={{ opacity, y }}>
      {children}
    </Tag>
  )
}

function ScrollStageItem({ stage, start, span, lift, as, children }: StageItemProps) {
  const ref = useRef<HTMLLIElement & HTMLDivElement>(null)
  const track = 'track' in stage ? stage.track : null
  const layout = stage.layout
  useLayoutEffect(() => {
    if (!track) return
    const animation = track.animate(
      ref.current,
      sampleKeyframes((p) => {
        const frame = revealFrame(toAnimation(p, layout), start, span, lift)
        return { opacity: frame.opacity, transform: `translateY(${frame.y}px)` }
      }),
    )
    return () => animation?.cancel()
  }, [track, layout, start, span, lift])
  const Tag = as
  return (
    <Tag ref={ref} className={as === 'li' ? 'flex' : undefined} style={{ opacity: 0 }}>
      {children}
    </Tag>
  )
}

interface MetricCardProps {
  readonly metric: MetricaResolvida
  readonly active: boolean
  /** `false` = valor final direto, sem contagem. */
  readonly animateCount: boolean
}

/** Exportado para o Portfólio e o Quem somos repetirem os cartões da Home. */
export function MetricCard({ metric, active, animateCount }: MetricCardProps) {
  const { tone, Visual } = METRIC_STYLES[metric.visual]
  const styles = TONES[tone]
  const numberClass = cn(
    'font-wide m-0 text-[clamp(44px,min(11.5svh,14vw),128px)] leading-[0.86] uppercase',
    styles.number,
  )

  return (
    <article
      className={cn(
        'group flex w-full flex-col gap-4 rounded-[24px] p-[clamp(14px,2.8svh,30px)] transition-transform duration-300 ease-out hover:-translate-y-1 md:gap-[clamp(16px,3svh,28px)]',
        styles.card,
      )}
    >
      <div className="flex flex-col gap-2">
        {metric.valor !== null ? (
          <p className={numberClass}>
            <span className="sr-only">
              {metric.prefixo}
              {metric.valor}
            </span>
            <span aria-hidden="true">
              {metric.prefixo ? <span className={styles.accent}>{metric.prefixo}</span> : null}
              {animateCount ? <CountUp value={metric.valor} active={active} /> : metric.valor}
            </span>
          </p>
        ) : (
          <p className={numberClass}>{metric.exibicao}</p>
        )}
        <p className={cn('m-0 max-w-[30ch] text-[13px] leading-snug md:text-[clamp(14px,2svh,16px)]', styles.label)}>
          {metric.rotulo}
        </p>
      </div>
      <div className="mt-auto">
        <Visual active={active} metrica={metric} />
      </div>
    </article>
  )
}

function CountUp({ value, active }: { readonly value: number; readonly active: boolean }) {
  const count = useMotionValue(0)
  const text = useTransform(count, (v) => Math.round(v).toString())

  useEffect(() => {
    if (!active) return
    const controls = animate(count, value, { duration: 1.4, ease: [0.16, 1, 0.3, 1] })
    return () => controls.stop()
  }, [active, count, value])

  return <motion.span>{text}</motion.span>
}
