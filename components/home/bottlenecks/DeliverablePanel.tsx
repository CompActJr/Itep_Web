'use client'

import { AnimatePresence, motion, useInView, useReducedMotion, useSpring } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CalendarRange,
  ChartColumn,
  Flag,
  Gauge,
  Layers,
  LayoutGrid,
  type LucideIcon,
  Map as MapIcon,
  PackageCheck,
  Percent,
  Route,
  Ruler,
  Scale,
  Search,
  Target,
  TrendingUp,
  Wallet,
  Workflow,
} from 'lucide-react'
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useGargalo } from '@/components/providers/SiteProvider'
import { ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { Entregavel, Gargalo, Home, IconeEntregavel } from '@/lib/content/schemas'
import { rotaSecao, rotaSolucao } from '@/lib/rotas'
import { BottleneckVisual } from './visuals/BottleneckVisual'
import type { VisualMode } from './visuals/shared'

const ICONS: Record<IconeEntregavel, LucideIcon> = {
  calculator: Calculator,
  percent: Percent,
  target: Target,
  wallet: Wallet,
  layers: Layers,
  calendar: CalendarRange,
  map: MapIcon,
  workflow: Workflow,
  gauge: Gauge,
  chart: ChartColumn,
  package: PackageCheck,
  trending: TrendingUp,
  route: Route,
  grid: LayoutGrid,
  ruler: Ruler,
  search: Search,
  flag: Flag,
  scale: Scale,
}

const MODES: readonly VisualMode[] = ['antes', 'depois']

/** "A", "A e B", "A, B e C": nomes dos serviços em texto corrido (o " e " vem do conteúdo). */
function serviceNames(slugs: readonly string[], nomes: Readonly<Record<string, string>>, conector: string): string {
  const names = slugs.map((slug) => nomes[slug] ?? slug)
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')}${conector}${names[names.length - 1]}`
}
const AUTOPLAY_DELAY_MS = 2200

interface DeliverablePanelProps {
  /** Gargalos que o painel pode mostrar (todos na Home; os da solução na página dela). */
  readonly gargalos: readonly Gargalo[]
  readonly nomesDosServicos: Readonly<Record<string, string>>
  readonly textos: Home['gargalos']['painel']
  /** Gargalo fixo (página de uma solução). Sem ele, o painel segue o gargalo compartilhado da Home. */
  readonly bottleneckId?: string
  /** Prefixo do id do painel e das abas que o controlam (padrão `gargalo`, o da Home). */
  readonly idPrefix?: string
  /** `false` quando não há abas controlando o painel (solução com um gargalo só). */
  readonly tabbed?: boolean
  /** Ações no rodapé do painel. Padrão: "Ver a solução" e "Quero resolver isso" (Home). */
  readonly actions?: ReactNode
}

/** A "solução na palma da mão": prancheta com o entregável concreto, Antes → Depois e ícones clicáveis. */
export function DeliverablePanel({
  gargalos,
  nomesDosServicos,
  textos,
  bottleneckId,
  idPrefix = 'gargalo',
  tabbed = true,
  actions,
}: DeliverablePanelProps) {
  const shared = useGargalo()
  const wanted = bottleneckId ?? shared.selected
  const reduceMotion = useReducedMotion()
  // Se o gargalo escolhido não está nesta lista, o painel mostra o primeiro dela
  const bottleneck = gargalos.find((gargalo) => gargalo.slug === wanted) ?? gargalos[0]
  const selected = bottleneck?.slug ?? wanted
  const panelRef = useRef<HTMLDivElement>(null)
  const seen = useInView(panelRef, { once: true, amount: 0.5 })
  const [modeState, setMode] = useState<VisualMode>('antes')
  const [activePart, setActivePart] = useState<string | null>(null)
  // Gargalo em que o visitante já mexeu (Antes/Depois ou entregáveis): ali a troca automática não acontece mais
  const [touchedFor, setTouchedFor] = useState<string | null>(null)
  const touched = touchedFor === selected

  // Trocou de gargalo: volta para o "Antes", sem entregável destacado (ajuste de estado durante o render,
  // como recomenda a documentação do React, em vez de um efeito)
  const [shownFor, setShownFor] = useState(selected)
  if (shownFor !== selected) {
    setShownFor(selected)
    setMode('antes')
    setActivePart(null)
  }

  // A cada gargalo: mostra o "Antes" por um instante e transforma no "Depois" sozinho.
  useEffect(() => {
    if (!seen || reduceMotion || touched) return
    const timer = window.setTimeout(() => setMode('depois'), AUTOPLAY_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [selected, seen, reduceMotion, touched])

  // Com movimento reduzido não há a transformação: o painel já mostra o "Depois"
  const mode: VisualMode = reduceMotion && !touched ? 'depois' : modeState

  // Inclinação sutil ao passar o mouse: o entregável "na mão".
  const rotateX = useSpring(0, { stiffness: 180, damping: 18 })
  const rotateY = useSpring(0, { stiffness: 180, damping: 18 })
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    rotateY.set(((event.clientX - rect.left) / rect.width - 0.5) * 5)
    rotateX.set(-((event.clientY - rect.top) / rect.height - 0.5) * 5)
  }
  const resetTilt = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  const chooseMode = (next: VisualMode) => {
    setTouchedFor(selected)
    setMode(next)
    if (next === 'antes') setActivePart(null)
  }

  const togglePart = (part: Entregavel) => {
    setTouchedFor(selected)
    setMode('depois')
    setActivePart((current) => (current === part.slug ? null : part.slug))
  }

  if (!bottleneck) return null

  const activeCaption = bottleneck.entregaveis.find((part) => part.slug === activePart)?.legenda
  const statement = activeCaption ?? (mode === 'antes' ? bottleneck.antes : bottleneck.depois)

  return (
    <motion.div
      ref={panelRef}
      role={tabbed ? 'tabpanel' : 'group'}
      id={`${idPrefix}-painel`}
      aria-labelledby={tabbed ? `${idPrefix}-tab-${selected}` : undefined}
      aria-label={tabbed ? undefined : bottleneck.rotulo}
      onPointerMove={onPointerMove}
      onPointerLeave={resetTilt}
      style={{ rotateX, rotateY, transformPerspective: 1400 }}
      className="relative rounded-[28px] bg-white p-[clamp(16px,2.6svh,26px)] text-petrol-900 shadow-[0_50px_100px_-40px_rgb(0_0_0/0.75)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 min-w-0 text-[13px] leading-snug text-ink-600">
          {bottleneck.servicos.length > 1 ? textos.solucaoPlural : textos.solucaoSingular}
          <span className="font-semibold text-petrol-900">
            {serviceNames(bottleneck.servicos, nomesDosServicos, textos.conectorLista)}
          </span>
        </p>
        <div role="group" aria-label={textos.comparar} className="flex rounded-full bg-sky-100 p-1">
          {MODES.map((option) => {
            const isActive = mode === option
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isActive}
                onClick={() => chooseMode(option)}
                className="relative isolate h-8 rounded-full px-4 text-sm font-semibold"
              >
                {isActive ? (
                  <motion.span
                    layoutId={`${idPrefix}-modo-ativo`}
                    className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_2px_8px_rgb(12_63_81/0.15)]"
                    transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                  />
                ) : null}
                <span className={isActive ? (option === 'antes' ? 'text-alert' : 'text-azul-800') : 'text-ink-600'}>
                  {option === 'antes' ? textos.antes : textos.depois}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={selected}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="mt-3 text-[clamp(17px,min(1.6vw,3.1svh),22px)] leading-snug font-bold"
        >
          {bottleneck.sintoma}
        </motion.p>
      </AnimatePresence>

      <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,196px)]">
        <div className="relative h-[clamp(176px,31svh,264px)] overflow-hidden rounded-2xl bg-sky-50 ring-1 ring-line">
          <div className="absolute inset-0 p-2">
            <BottleneckVisual
              key={selected}
              slug={selected}
              mode={mode}
              active={activePart}
              descricao={bottleneck.visual}
            />
          </div>
        </div>

        <div role="group" aria-labelledby={`${idPrefix}-entregaveis`} className="flex flex-col gap-2 md:justify-center">
          <p id={`${idPrefix}-entregaveis`} className="m-0 text-[13px] font-semibold text-ink-600">
            {textos.recebe}
          </p>
          <div className="grid grid-cols-3 gap-2 md:grid-cols-1">
            {bottleneck.entregaveis.map((part) => {
              const Icon = ICONS[part.icone]
              const isActive = activePart === part.slug
              return (
                <button
                  key={part.slug}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => togglePart(part)}
                  className={cn(
                    'flex min-h-11 flex-col items-center gap-2 rounded-xl px-2 py-2.5 text-center text-xs leading-tight font-medium ring-1 transition-[background-color,box-shadow,color] md:flex-row md:px-3 md:text-left md:text-sm',
                    isActive
                      ? 'bg-petrol-900 text-white ring-petrol-900'
                      : 'bg-white text-petrol-900 ring-line hover:ring-petrol-900/40',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors',
                      isActive ? 'bg-azul-400 text-petrol-900' : 'bg-sky-100 text-azul-800',
                    )}
                  >
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  {part.rotulo}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite" className="m-0 flex min-h-[2.5em] items-center gap-2 text-sm leading-snug text-ink-600">
          <span
            aria-hidden="true"
            className={cn(
              'size-2 shrink-0 rounded-full',
              activeCaption ? 'bg-azul-400' : mode === 'antes' ? 'bg-alert' : 'bg-azul-700',
            )}
          />
          {statement}
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2">
          {actions ?? (
            <>
              {/* Quem quer entender mais vai para a página da solução; quem já decidiu vai ao formulário */}
              <Link
                href={rotaSolucao(bottleneck.solucao)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full text-sm font-semibold text-azul-800 hover:text-petrol-900"
              >
                {textos.verSolucao}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <ButtonLink href={rotaSecao('diagnostico')} variant="accent">
                {textos.resolver}
                <ArrowRight
                  className="size-4 transition-transform group-hover/btn:translate-x-0.5"
                  aria-hidden="true"
                />
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}
