'use client'

import { useState } from 'react'
import { useSite } from '@/components/providers/SiteProvider'
import { DetailToggle } from '@/components/ui/DetailToggle'
import { RichText } from '@/components/ui/RichText'
import type { Catalogo, Solucao } from '@/lib/content/schemas'

interface SolutionPainsProps {
  readonly solucao: Pick<Solucao, 'dores' | 'doresResumo'>
  readonly textos: Pick<Catalogo['solucao'], 'doresRotulo' | 'chamada' | 'verCompleta'>
}

/**
 * O slide "PARA EMPRESAS QUE" do portfólio: dores em uma linha cada, em cartões numerados (como os passos do
 * "Como funciona"). O texto completo do portfólio fica a um clique.
 */
export function SolutionPains({ solucao, textos }: SolutionPainsProps) {
  const { interface: ui } = useSite()
  const [completo, setCompleto] = useState(false)
  const dores = completo ? solucao.dores : solucao.doresResumo

  return (
    <section
      aria-labelledby="dores-titulo"
      className="bg-[linear-gradient(180deg,#ffffff_0%,#EEF7FA_100%)] py-[clamp(56px,6vw,96px)]"
    >
      <div className="container-site grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col items-start gap-5 lg:col-span-4">
          <h2
            id="dores-titulo"
            className="label-band m-0 w-fit bg-sky-200 px-5 py-2 font-sans text-sm font-extrabold tracking-[0.02em] text-petrol-900 underline decoration-2 underline-offset-4"
          >
            {textos.doresRotulo}
          </h2>
          <p className="font-wide m-0 text-[clamp(40px,4vw,60px)] leading-[0.92] text-petrol-900 uppercase">
            {textos.chamada}
          </p>
          <DetailToggle
            expanded={completo}
            onToggle={() => setCompleto((value) => !value)}
            controls="dores-lista"
            moreLabel={textos.verCompleta}
            lessLabel={ui.verResumo}
          />
        </div>
        <ol id="dores-lista" className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:col-span-8 lg:gap-4">
          {dores.map((dor, index) => (
            <li
              key={dor}
              className="flex items-start gap-4 rounded-[24px] bg-white p-5 text-[17px] leading-snug text-ink-700 shadow-[0_18px_40px_-34px_rgb(12_63_81/0.6)] ring-1 ring-sky-200"
            >
              <span
                aria-hidden="true"
                className="font-label flex size-10 shrink-0 items-center justify-center rounded-full bg-petrol-900 text-sm text-white shadow-[0_0_0_6px_rgb(41_163_201/0.18)]"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="pt-1.5">
                <RichText text={dor} strongClassName="font-bold text-petrol-900" />
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
