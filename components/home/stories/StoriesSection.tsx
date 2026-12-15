import { ArrowRight, ArrowUpRight, Quote } from 'lucide-react'
import Link from 'next/link'
import { Squiggle } from '@/components/brand/Squiggle'
import type { Case, Depoimento, Home } from '@/lib/content/schemas'
import { ROTAS } from '@/lib/rotas'

interface StoriesSectionProps {
  readonly textos: Home['cases']
  readonly cases: readonly Case[]
  readonly depoimentos: readonly Depoimento[]
}

/**
 * Prova da Home: um depoimento em destaque e os títulos dos cases, que levam ao Portfólio.
 * Os outros depoimentos, os cards completos e a grade de clientes ficam na página Portfólio.
 * O depoimento escolhido é o único com trecho literal (os demais são resumos atribuídos).
 */
export function StoriesSection({ textos, cases, depoimentos }: StoriesSectionProps) {
  const featured = depoimentos.find((item) => item.citacao) ?? depoimentos[0]

  return (
    <section id="cases" aria-labelledby="cases-titulo" className="bg-white py-[clamp(12px,2vw,28px)]">
      <div className="relative isolate mx-[clamp(8px,1.5vw,24px)] overflow-hidden rounded-[clamp(28px,3vw,48px)] bg-[linear-gradient(160deg,#0A5D80_0%,#0C3F51_72%)]">
        <div aria-hidden="true" className="itep-pattern-dark absolute inset-0 -z-10" />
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
        <div className="container-site flex flex-col gap-10 py-[clamp(56px,7vw,96px)]">
          <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 id="cases-titulo" className="display-2 title-bar m-0 text-white">
              {textos.titulo}
            </h2>
            <Link
              href={ROTAS.portfolio}
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full font-semibold text-white hover:text-sky-100"
            >
              {textos.verPortfolio}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </header>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
            {featured ? (
              <figure className="relative m-0 flex flex-col justify-center gap-5 rounded-[32px] bg-white p-[clamp(24px,4vw,48px)] text-petrol-900 shadow-[0_30px_60px_-34px_rgb(0_0_0/0.55)]">
                <Quote aria-hidden="true" className="absolute top-7 right-7 size-14 text-sky-200" strokeWidth={1.5} />
                {featured.citacao ? (
                  <blockquote className="m-0">
                    <p className="m-0 max-w-[14ch] font-display text-[clamp(40px,4.6vw,64px)] leading-[0.96] uppercase">
                      “{featured.citacao}”
                    </p>
                  </blockquote>
                ) : null}
                <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
                  <span className="font-semibold">{featured.pessoa}</span>
                  <span className="text-ink-600">{featured.empresa}</span>
                </figcaption>
              </figure>
            ) : null}

            <div className="flex flex-col justify-center gap-3 rounded-[32px] bg-white/8 p-[clamp(20px,3vw,32px)] ring-1 ring-white/15">
              <h3 className="m-0 text-lg font-semibold text-white">{textos.casesTitulo}</h3>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {cases.map((study) => (
                  <li key={study.slug}>
                    <Link
                      href={`${ROTAS.portfolio}#case-${study.slug}`}
                      className="flex min-h-11 items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3 text-[15px] leading-snug font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/15"
                    >
                      {study.titulo}
                      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
