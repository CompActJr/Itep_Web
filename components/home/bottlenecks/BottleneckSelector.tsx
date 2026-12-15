'use client'

import { motion } from 'framer-motion'
import { type KeyboardEvent, useRef } from 'react'
import { useGargalo } from '@/components/providers/SiteProvider'
import { cn } from '@/lib/cn'
import type { Gargalo } from '@/lib/content/schemas'

interface BottleneckSelectorProps {
  readonly labelledBy: string
  /** Gargalos listados: todos (Home) ou os de uma solução. */
  readonly items: readonly Pick<Gargalo, 'slug' | 'rotulo'>[]
  /** Seleção local; sem ela, o seletor usa o gargalo compartilhado com o formulário. */
  readonly selected?: string
  readonly onSelect?: (slug: string) => void
  /** Prefixo dos ids das abas e do painel (padrão `gargalo`, o da Home). */
  readonly idPrefix?: string
}

/**
 * Seletor vertical estilo "níveis de voo": um trilho fino com o chevron da marca
 * deslizando até a opção ativa, que cresce enquanto as outras recuam.
 */
export function BottleneckSelector({
  labelledBy,
  items,
  selected: selectedProp,
  onSelect,
  idPrefix = 'gargalo',
}: BottleneckSelectorProps) {
  const shared = useGargalo()
  const selected = selectedProp ?? shared.selected
  const select = onSelect ?? shared.select
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const focusAndSelect = (index: number) => {
    const total = items.length
    const next = items[(index + total) % total]
    if (!next) return
    select(next.slug)
    tabRefs.current[(index + total) % total]?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const actions: Record<string, () => void> = {
      ArrowDown: () => focusAndSelect(index + 1),
      ArrowRight: () => focusAndSelect(index + 1),
      ArrowUp: () => focusAndSelect(index - 1),
      ArrowLeft: () => focusAndSelect(index - 1),
      Home: () => focusAndSelect(0),
      End: () => focusAndSelect(items.length - 1),
    }
    const action = actions[event.key]
    if (action) {
      event.preventDefault()
      action()
    }
  }

  return (
    <div role="tablist" aria-orientation="vertical" aria-labelledby={labelledBy} className="relative flex flex-col">
      <span aria-hidden="true" className="absolute top-3 bottom-3 left-[7px] w-px bg-white/15" />
      {items.map((bottleneck, index) => {
        const active = bottleneck.slug === selected
        return (
          <button
            key={bottleneck.slug}
            ref={(element) => {
              tabRefs.current[index] = element
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${bottleneck.slug}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-painel`}
            tabIndex={active ? 0 : -1}
            onClick={() => select(bottleneck.slug)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className="group relative flex items-center gap-4 rounded-xl py-[clamp(7px,1.35svh,12px)] pr-2 pl-9 text-left"
          >
            {active ? (
              <motion.span
                layoutId={`${idPrefix}-marcador`}
                aria-hidden="true"
                className="absolute top-1/2 left-0 -mt-2 flex size-4 items-center justify-center"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              >
                <span className="size-3 rounded-full bg-azul-400 shadow-[0_0_0_4px_rgb(41_163_201/0.25)]" />
              </motion.span>
            ) : (
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-[4px] size-[7px] -translate-y-1/2 rounded-full bg-white/25 transition-colors group-hover:bg-white/60"
              />
            )}
            <span
              className={cn(
                'font-label w-6 shrink-0 text-xs transition-colors',
                active ? 'text-sky-300' : 'text-mist-400 group-hover:text-mist-300',
              )}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <motion.span
              className={cn(
                'text-[clamp(16px,min(1.6vw,3svh),21px)] leading-tight font-semibold transition-colors',
                active ? 'text-white' : 'text-white/55 group-hover:text-white/85',
              )}
              animate={{ scale: active ? 1 : 0.86 }}
              style={{ originX: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            >
              {bottleneck.rotulo}
            </motion.span>
          </button>
        )
      })}
    </div>
  )
}
