'use client'

import { useInView } from 'framer-motion'
import Image from 'next/image'
import { useRef } from 'react'
import { MetricCard } from '@/components/home/proof/ProofSection'
import type { Cliente, Portfolio } from '@/lib/content/schemas'
import type { MetricaResolvida } from '@/lib/metricas'

interface PortfolioStatsProps {
  readonly clientes: readonly Cliente[]
  /** Métricas da Home escolhidas em portfolio.json (numeros.metricas), na ordem de lá. */
  readonly metricas: readonly MetricaResolvida[]
  readonly textos: Portfolio['numeros']
}

/**
 * Visual da abertura do Portfólio: os cartões de números da Home (com os mesmos desenhos) e um cartão de
 * clientes com logos empilhadas, como avatares (as logos escolhidas em portfolio.json, numeros.logos).
 */
export function PortfolioStats({ clientes, metricas, textos }: PortfolioStatsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const stack = textos.logos
    .map((slug) => clientes.find((client) => client.slug === slug))
    .filter((client): client is Cliente & { logo: string } => Boolean(client?.logo))

  return (
    <div ref={ref} className="mx-auto grid w-full max-w-[580px] grid-cols-2 gap-3 md:gap-4">
      <div className="col-span-2 flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-white p-[clamp(16px,2.4vw,26px)] text-petrol-900 shadow-[0_30px_60px_-34px_rgb(0_0_0/0.7)]">
        <div className="flex flex-col gap-1">
          <p className="font-wide m-0 text-[clamp(56px,6vw,88px)] leading-[0.86]">{clientes.length}</p>
          <p className="m-0 text-[15px] font-medium text-ink-600">{textos.clientesRotulo}</p>
        </div>
        <ul className="m-0 flex list-none p-0" aria-label={textos.logosRotulo}>
          {stack.map((client, index) => (
            <li
              key={client.slug}
              className="-ml-3 flex size-14 items-center justify-center overflow-hidden rounded-full bg-white p-2 shadow-[0_10px_24px_-12px_rgb(12_63_81/0.6)] ring-2 ring-sky-100 first:ml-0 md:size-16"
              style={{ zIndex: stack.length - index }}
            >
              <span className="relative block size-full">
                <Image src={client.logo} alt={client.nome} fill sizes="64px" className="object-contain" />
              </span>
            </li>
          ))}
        </ul>
      </div>
      {metricas.map((metrica) => (
        <div key={metrica.slug} className="flex">
          <MetricCard metric={metrica} active={inView} animateCount={metrica.valor !== null} />
        </div>
      ))}
    </div>
  )
}
