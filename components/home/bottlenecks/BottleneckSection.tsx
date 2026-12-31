'use client'

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { BottleneckSelector } from '@/components/blocos/gargalos/BottleneckSelector'
import { DeliverablePanel } from '@/components/blocos/gargalos/DeliverablePanel'
import type { Gargalo, Home, Solucao } from '@/lib/content/schemas'
import { COARSE_POINTER_QUERY, useMediaQuery } from '@/lib/useMediaQuery'
import { SolutionShortcuts } from './SolutionShortcuts'

interface BottleneckSectionProps {
  readonly textos: Home['gargalos']
  readonly gargalos: readonly Gargalo[]
  readonly solucoes: readonly Solucao[]
  /** slug -> nome de cada serviço, para a linha "Solução da ITEP Jr.: ..." do painel. */
  readonly nomesDosServicos: Readonly<Record<string, string>>
}

/**
 * Seção de gargalos. Ao entrar na tela, uma lâmina azul-marinho cresce até ocupar
 * toda a largura (scaleX + opacity, só GPU) e o ambiente vira azul profundo.
 * Também é a porta das soluções (a seção "Nossas soluções" virou a linha de atalhos), então a Home
 * tem um caminho só do problema à solução. No celular os atalhos vêm depois do painel, para o seletor
 * continuar colado ao resultado; no desktop ficam sob o seletor.
 */
export function BottleneckSection({ textos, gargalos, solucoes, nomesDosServicos }: BottleneckSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start 0.98', 'start 0.2'] })
  // Mola só com mouse; no toque a rolagem já é contínua e a mola deixaria a animação atrás do dedo
  const coarse = useMediaQuery(COARSE_POINTER_QUERY)
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })
  const progress = coarse ? scrollYProgress : smooth

  const sheetOpacity = useTransform(progress, [0, 0.35], [0, 1])
  const sheetScale = useTransform(progress, [0, 1], [0.9, 1])
  const contentOpacity = useTransform(progress, [0.35, 0.85], [0, 1])
  const contentY = useTransform(progress, [0.35, 1], [36, 0])

  return (
    <section
      ref={sectionRef}
      id="gargalos"
      aria-labelledby="gargalos-titulo"
      className="on-dark relative isolate overflow-hidden text-white"
    >
      <motion.div
        aria-hidden="true"
        className="itep-pattern-dark absolute inset-0 -z-10 rounded-[clamp(24px,3vw,44px)] bg-petrol-900 will-change-transform"
        style={reduceMotion ? undefined : { opacity: sheetOpacity, scaleX: sheetScale }}
      />
      <motion.div
        className="container-site flex min-h-svh flex-col justify-center gap-[clamp(18px,3.6svh,40px)] pt-[calc(var(--nav-h)+clamp(16px,3svh,36px))] pb-[clamp(28px,5svh,56px)]"
        style={reduceMotion ? undefined : { opacity: contentOpacity, y: contentY }}
      >
        <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <h2
            id="gargalos-titulo"
            className="display-2 title-bar m-0 max-w-[15em] text-[clamp(40px,min(4.6vw,8.4svh),68px)]"
          >
            {textos.titulo}
          </h2>
          <p className="m-0 max-w-[30ch] text-[15px] leading-snug text-mist-300 lg:pb-1.5 lg:text-right">
            {textos.apoio}
          </p>
        </header>

        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_auto] lg:gap-x-12 lg:gap-y-7">
          <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
            <BottleneckSelector labelledBy="gargalos-titulo" items={gargalos} />
          </div>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <DeliverablePanel gargalos={gargalos} nomesDosServicos={nomesDosServicos} textos={textos.painel} />
          </div>
          <SolutionShortcuts
            solucoes={solucoes}
            rotulo={textos.atalhosRotulo}
            todosServicos={textos.todosServicos}
            className="lg:col-start-1 lg:row-start-2 lg:self-start"
          />
        </div>
      </motion.div>
    </section>
  )
}
