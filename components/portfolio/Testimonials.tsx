'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Quote } from 'lucide-react'
import { type KeyboardEvent, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import type { Depoimento, Portfolio } from '@/lib/content/schemas'

interface TestimonialsProps {
  readonly depoimentos: readonly Depoimento[]
  readonly textos: Portfolio['depoimentos']
}

/**
 * Depoimentos reais com seletor por nome.
 * Só o trecho literal aparece entre aspas; o restante é apresentado como resumo atribuído.
 */
export function Testimonials({ depoimentos, textos }: TestimonialsProps) {
  const [activeId, setActiveId] = useState<string>(depoimentos[0]?.slug ?? '')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const active = depoimentos.find((item) => item.slug === activeId) ?? depoimentos[0]

  const move = (index: number) => {
    const total = depoimentos.length
    const target = depoimentos[(index + total) % total]
    if (!target) return
    setActiveId(target.slug)
    tabRefs.current[(index + total) % total]?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(index + 1)
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault()
      move(index - 1)
    }
  }

  if (!active) return null

  return (
    <div className="grid overflow-hidden rounded-[32px] bg-white text-petrol-900 shadow-[0_30px_60px_-34px_rgb(0_0_0/0.55)] lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4 border-b border-sky-200 p-6 lg:border-r lg:border-b-0 lg:p-8">
        <h3 id="depoimentos-titulo" className="m-0 text-lg font-semibold">
          {textos.listaTitulo}
        </h3>
        <div
          role="tablist"
          aria-labelledby="depoimentos-titulo"
          aria-orientation="vertical"
          className="flex flex-col gap-1.5"
        >
          {depoimentos.map((item, index) => {
            const isActive = item.slug === active.slug
            return (
              <button
                key={item.slug}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                type="button"
                role="tab"
                id={`depoimento-tab-${item.slug}`}
                aria-selected={isActive}
                aria-controls="depoimento-painel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveId(item.slug)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={cn(
                  'flex items-center gap-3 rounded-2xl p-3 text-left transition-colors',
                  isActive ? 'bg-sky-50 ring-1 ring-sky-200' : 'hover:bg-sky-50/70',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                    isActive ? 'bg-petrol-900 text-white' : 'bg-sky-200 text-petrol-900',
                  )}
                >
                  {initials(item.pessoa)}
                </span>
                <span className="flex flex-col">
                  <span className="font-semibold text-petrol-900">{item.pessoa}</span>
                  <span className="text-sm text-ink-600">
                    {item.cargo ? `${item.cargo}, ` : ''}
                    {item.empresa}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id="depoimento-painel"
        aria-labelledby={`depoimento-tab-${active.slug}`}
        className="relative flex min-h-[300px] flex-col justify-center p-[clamp(24px,4vw,56px)]"
      >
        <Quote aria-hidden="true" className="absolute top-8 right-8 size-16 text-sky-200" strokeWidth={1.5} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.figure
            key={active.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative m-0 flex flex-col gap-5"
          >
            {active.citacao ? (
              <blockquote className="m-0">
                <p className="m-0 font-display text-[clamp(40px,4.6vw,64px)] leading-[0.96] text-petrol-900 uppercase">
                  “{active.citacao}”
                </p>
              </blockquote>
            ) : null}
            <p
              className={cn(
                'm-0 max-w-[46ch] leading-relaxed text-ink-700',
                active.citacao ? 'text-lg' : 'text-[clamp(20px,2vw,26px)] leading-snug font-semibold text-petrol-900',
              )}
            >
              {active.resumo}
            </p>
            <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
              <span className="font-semibold text-petrol-900">{active.pessoa}</span>
              <span className="text-ink-600">{active.empresa}</span>
              {active.citacao ? null : (
                <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-ink-600 ring-1 ring-sky-200">
                  {textos.resumoSelo}
                </span>
              )}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
    </div>
  )
}

function initials(name: string): string {
  const parts = name.split(' ').filter((part) => part.length > 2)
  return `${parts[0]?.charAt(0) ?? ''}${parts[parts.length - 1]?.charAt(0) ?? ''}`
}
