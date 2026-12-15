'use client'

import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Squiggle } from '@/components/brand/Squiggle'
import { BottleneckSelector } from '@/components/home/bottlenecks/BottleneckSelector'
import { DeliverablePanel } from '@/components/home/bottlenecks/DeliverablePanel'
import { buttonClass } from '@/components/ui/Button'
import type { Gargalo, Home } from '@/lib/content/schemas'
import { DiagnosticLink } from './DiagnosticLink'

interface PracticeSheetProps {
  readonly gargalos: readonly Gargalo[]
  readonly titulo: string
  readonly apoio?: string
  /** "Quero resolver isso" */
  readonly resolver: string
  readonly painel: Home['gargalos']['painel']
  readonly nomesDosServicos: Readonly<Record<string, string>>
}

/**
 * "O que muda na prática": a lâmina escura e o painel Antes/Depois dos gargalos da Home, só com os gargalos
 * desta página (da solução ou do serviço). Com mais de um, o seletor da Home aparece ao lado.
 */
export function PracticeSheet({ gargalos, titulo, apoio, resolver, painel, nomesDosServicos }: PracticeSheetProps) {
  const [current, setCurrent] = useState(gargalos[0]?.slug ?? '')
  const tabbed = gargalos.length > 1
  const active = gargalos.find((item) => item.slug === current) ?? gargalos[0]
  if (!active) return null

  return (
    <section
      id="o-que-muda"
      aria-labelledby="resolve-titulo"
      className="scroll-mt-[calc(var(--nav-h)+8px)] bg-white py-[clamp(12px,2vw,28px)]"
    >
      <div className="on-dark itep-pattern-dark relative isolate mx-[clamp(8px,1.5vw,24px)] overflow-hidden rounded-[clamp(28px,3vw,48px)] bg-petrol-900 text-white">
        <Squiggle
          tone="dark"
          variant="curl"
          className="pointer-events-none absolute -top-10 -right-12 -z-10 w-[clamp(280px,34vw,520px)]"
        />
        <Squiggle
          tone="dark"
          variant="wave"
          className="pointer-events-none absolute -bottom-16 -left-20 -z-10 w-[clamp(280px,34vw,520px)]"
        />
        <div className="container-site grid items-center gap-10 py-[clamp(56px,7vw,96px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <h2 id="resolve-titulo" className="display-2 title-bar m-0 text-white">
                {titulo}
              </h2>
              {apoio ? <p className="m-0 text-lg text-sky-100">{apoio}</p> : null}
            </div>
            {tabbed ? (
              <BottleneckSelector
                labelledBy="resolve-titulo"
                items={gargalos}
                selected={active.slug}
                onSelect={setCurrent}
                idPrefix="muda"
              />
            ) : (
              <p className="m-0 flex items-center gap-3 rounded-2xl bg-white/8 p-4 text-xl font-semibold ring-1 ring-white/12">
                <span
                  aria-hidden="true"
                  className="size-3 shrink-0 rounded-full bg-azul-400 shadow-[0_0_0_4px_rgb(41_163_201/0.25)]"
                />
                {active.rotulo}
              </p>
            )}
          </div>
          <DeliverablePanel
            gargalos={gargalos}
            nomesDosServicos={nomesDosServicos}
            textos={painel}
            bottleneckId={active.slug}
            idPrefix="muda"
            tabbed={tabbed}
            actions={
              <DiagnosticLink gargalo={active.slug} className={buttonClass('accent', 'md')}>
                {resolver}
                <ArrowRight className="size-4" aria-hidden="true" />
              </DiagnosticLink>
            }
          />
        </div>
      </div>
    </section>
  )
}
