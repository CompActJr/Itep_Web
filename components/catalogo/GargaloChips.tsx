'use client'

import { ArrowUpRight } from 'lucide-react'
import { SectionLink } from '@/components/layout/SectionLink'
import { useGargalo } from '@/components/providers/SiteProvider'
import { cn } from '@/lib/cn'
import type { Gargalo } from '@/lib/content/schemas'

interface GargaloChipsProps {
  readonly gargalos: readonly Pick<Gargalo, 'slug' | 'rotulo'>[]
  /** Rótulo da lista para leitores de tela. */
  readonly rotulo: string
  readonly className?: string
}

/**
 * Gargalos em pílulas, numa linha que quebra. Cada pílula leva à seção de gargalos da Home já com aquele
 * gargalo aberto: o painel Antes/Depois fica só na Home (mapa de dois níveis).
 */
export function GargaloChips({ gargalos, rotulo, className }: GargaloChipsProps) {
  const { select } = useGargalo()
  if (gargalos.length === 0) return null

  return (
    <ul aria-label={rotulo} className={cn('m-0 flex list-none flex-wrap gap-2 p-0', className)}>
      {gargalos.map((gargalo) => (
        <li key={gargalo.slug}>
          <SectionLink
            section="gargalos"
            onNavigate={() => select(gargalo.slug)}
            className="group inline-flex min-h-11 items-center gap-2.5 rounded-full bg-white py-2 pr-4 pl-3 text-sm font-semibold text-petrol-900 ring-1 ring-sky-200 transition-colors hover:bg-sky-100"
          >
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full bg-alert shadow-[0_0_0_4px_rgb(181_58_10/0.15)]"
            />
            {gargalo.rotulo}
            <ArrowUpRight
              className="size-4 shrink-0 text-azul-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </SectionLink>
        </li>
      ))}
    </ul>
  )
}
