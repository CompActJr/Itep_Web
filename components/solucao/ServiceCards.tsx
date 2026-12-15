'use client'

import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Squiggle } from '@/components/brand/Squiggle'
import { useSite } from '@/components/providers/SiteProvider'
import { DetailToggle } from '@/components/ui/DetailToggle'
import type { Servico } from '@/lib/content/schemas'
import { rotaServico } from '@/lib/rotas'

interface ServiceCardsProps {
  readonly servicos: readonly Servico[]
  readonly titulo: string
  /** Botão que troca o resumo pelas ferramentas completas. */
  readonly verFerramentas: string
  /** Texto do link de cada cartão para a página do serviço. */
  readonly verServico: string
}

/**
 * Serviços de uma solução (o bloco "SERVIÇOS" do portfólio): o nome na faixa azul que some para a direita,
 * o resumo de uma linha e, a um clique, as ferramentas completas. Cada cartão leva à página do serviço.
 */
export function ServiceCards({ servicos, titulo, verFerramentas, verServico }: ServiceCardsProps) {
  const { interface: ui } = useSite()
  const [completo, setCompleto] = useState(false)

  return (
    <section
      id="servicos-da-solucao"
      aria-labelledby="servicos-titulo"
      className="relative isolate scroll-mt-[calc(var(--nav-h)+16px)] overflow-hidden bg-paper py-[clamp(56px,6vw,96px)]"
    >
      <Squiggle
        variant="loop"
        weight={26}
        className="pointer-events-none absolute -top-10 -right-28 -z-10 w-[clamp(320px,38vw,580px)]"
      />
      <div className="container-site flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="servicos-titulo" className="display-2 title-bar m-0 text-petrol-900">
            {titulo}
          </h2>
          <DetailToggle
            expanded={completo}
            onToggle={() => setCompleto((value) => !value)}
            controls="servicos-lista"
            moreLabel={verFerramentas}
            lessLabel={ui.verResumo}
          />
        </div>
        <ul id="servicos-lista" className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
          {servicos.map((servico, index) => (
            <li
              key={servico.slug}
              id={servico.slug}
              className="group relative flex scroll-mt-[calc(var(--nav-h)+16px)] flex-col gap-3 overflow-hidden rounded-[24px] bg-white p-5 ring-1 ring-line transition-[transform,box-shadow] duration-300 target:ring-2 target:ring-azul-400 hover:-translate-y-1 hover:shadow-[0_24px_48px_-32px_rgb(12_63_81/0.6)] md:p-6"
            >
              <span
                aria-hidden="true"
                className="font-wide pointer-events-none absolute -top-3 right-4 text-[clamp(84px,7vw,112px)] leading-none text-sky-100 transition-transform duration-500 group-hover:-translate-y-1"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="fade-band relative m-0 mr-20 rounded-l-md px-3 py-2 text-[17px] leading-snug font-bold text-petrol-900">
                <Link href={rotaServico(servico.slug)} className="rounded-md hover:text-azul-800">
                  {servico.nome}
                </Link>
              </h3>
              <p className="relative m-0 px-3 text-[15px] leading-relaxed text-azul-800">
                {completo ? servico.ferramentas : servico.resumo}
              </p>
              <Link
                href={rotaServico(servico.slug)}
                className="relative mt-auto inline-flex min-h-11 w-fit items-center gap-1.5 px-3 text-sm font-semibold text-petrol-900 hover:text-azul-800"
              >
                {verServico}
                <ArrowUpRight className="size-4" aria-hidden="true" />
                <span className="sr-only">: {servico.nome}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
