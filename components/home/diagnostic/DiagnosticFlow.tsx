'use client'

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import type { Home } from '@/lib/content/schemas'
import { COARSE_POINTER_QUERY, useMediaQuery } from '@/lib/useMediaQuery'

type Passo = Home['comoFunciona']['passos'][number]

interface DiagnosticFlowProps {
  readonly textos: Home['comoFunciona']
}

/**
 * Fluxo do diagnóstico gratuito. O scroll conduz um pequeno foguete pela trilha:
 * cada etapa alcançada acende, as próximas aguardam levemente apagadas.
 * Passos curtos e nenhuma ação própria: o formulário fica logo abaixo e no menu.
 */
export function DiagnosticFlow({ textos }: DiagnosticFlowProps) {
  const STEPS: readonly Passo[] = [...textos.passos].sort((a, b) => a.ordem - b.ordem)
  const listRef = useRef<HTMLOListElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 0.8', 'end 0.5'] })
  // Mola só com mouse; no toque a rolagem já é contínua e a mola deixaria a animação atrás do dedo
  const coarse = useMediaQuery(COARSE_POINTER_QUERY)
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.4 })
  const progress = coarse ? scrollYProgress : smooth
  const markerX = useTransform(progress, (v) => `${v * 100}%`)
  const markerY = useTransform(progress, (v) => `${v * 100}%`)
  const [reached, setReached] = useState(reduceMotion ? STEPS.length - 1 : 0)

  useMotionValueEvent(progress, 'change', (value) => {
    const index = Math.min(STEPS.length - 1, Math.floor(value * (STEPS.length - 1) + 0.04))
    setReached((current) => (current === index ? current : index))
  })

  const shown = reduceMotion ? STEPS.length - 1 : reached

  return (
    <section
      id="como-funciona"
      aria-labelledby="fluxo-titulo"
      className="bg-[linear-gradient(180deg,#ffffff_0%,#EEF7FA_160px,#EEF7FA_calc(100%_-_160px),#ffffff_100%)] py-[clamp(56px,6vw,96px)]"
    >
      <div className="container-site flex flex-col gap-12">
        <header className="flex max-w-2xl flex-col gap-3">
          <h2 id="fluxo-titulo" className="display-2 title-bar m-0">
            {textos.titulo}
          </h2>
          <p className="m-0 text-lg text-ink-600">{textos.apoio}</p>
        </header>

        {/* overflow-x-clip: o marcador anda dentro de um contêiner da largura da trilha e, deslocado em 100%,
            ampliaria a rolagem horizontal da página. Ele nunca sai da lista, então cortar aqui é seguro. */}
        <ol ref={listRef} className="relative m-0 grid list-none gap-9 overflow-x-clip p-0 md:grid-cols-4 md:gap-6">
          {/* Trilha horizontal (desktop): a rota pontilhada dos posts da ITEP, preenchida conforme a rolagem */}
          <span
            aria-hidden="true"
            className="route-dots-x absolute top-[19px] right-[12.5%] left-[12.5%] hidden h-1 md:block"
          />
          <motion.span
            aria-hidden="true"
            className="absolute top-5 right-[12.5%] left-[12.5%] hidden h-0.5 origin-left rounded-full bg-azul-500 md:block"
            style={reduceMotion ? undefined : { scaleX: progress }}
          />
          {reduceMotion ? null : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-5 right-[12.5%] left-[12.5%] hidden md:block"
            >
              <motion.div className="absolute inset-x-0 top-0" style={{ x: markerX }}>
                <TrailMarker direction="right" />
              </motion.div>
            </div>
          )}

          {/* Trilha vertical (celular) */}
          <span aria-hidden="true" className="route-dots-y absolute top-5 bottom-5 left-[19px] w-1 md:hidden" />
          <motion.span
            aria-hidden="true"
            className="absolute top-5 bottom-5 left-5 w-0.5 origin-top rounded-full bg-azul-500 md:hidden"
            style={reduceMotion ? undefined : { scaleY: progress }}
          />
          {reduceMotion ? null : (
            <div aria-hidden="true" className="pointer-events-none absolute top-5 bottom-5 left-5 md:hidden">
              <motion.div className="absolute inset-y-0 left-0" style={{ y: markerY }}>
                <TrailMarker direction="down" />
              </motion.div>
            </div>
          )}

          {STEPS.map((step, index) => {
            const isReached = index <= shown
            const isCurrent = index === shown
            return (
              <li key={step.slug} className="relative flex gap-5 md:flex-col md:items-center md:text-center">
                <span
                  className={cn(
                    'font-label relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full text-sm ring-4 ring-sky-50 transition-[background-color,color,box-shadow,transform] duration-500',
                    isReached
                      ? 'bg-petrol-900 text-white shadow-[0_0_0_6px_rgb(41_163_201/0.22)]'
                      : 'bg-white text-ink-500 shadow-[inset_0_0_0_1.5px_rgb(12_63_81/0.2)]',
                    isCurrent && !reduceMotion && 'scale-110',
                  )}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div
                  className={cn(
                    'flex flex-col gap-2 transition-[opacity,transform] duration-500 ease-out',
                    isReached ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-55',
                  )}
                >
                  <h3 className="m-0 text-xl font-semibold tracking-tight">{step.titulo}</h3>
                  <p className="m-0 text-[15px] leading-relaxed text-ink-600">{step.texto}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

/** Pequeno foguete da marca que percorre a trilha das etapas. */
function TrailMarker({ direction }: { readonly direction: 'right' | 'down' }) {
  return (
    <span
      className={cn(
        'absolute flex size-7 items-center justify-center rounded-full bg-white shadow-[0_4px_14px_rgb(12_111_155/0.35)] ring-1 ring-sky-200',
        direction === 'right' ? '-top-3.5 -left-3.5' : '-top-3.5 -left-[13px]',
      )}
    >
      <svg viewBox="0 0 24 24" className={cn('size-4', direction === 'right' ? 'rotate-90' : 'rotate-180')}>
        <polygon points="12,2 22,21 16.5,21 12,12 7.5,21 2,21" fill="#0C6F9B" />
      </svg>
    </span>
  )
}
