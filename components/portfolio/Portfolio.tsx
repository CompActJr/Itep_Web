import { ArrowUpRight, Check } from 'lucide-react'
import Image from 'next/image'
import { SectionLink } from '@/components/layout/SectionLink'
import type { Case, Cliente, Portfolio } from '@/lib/content/schemas'
import { preencher } from '@/lib/text'

interface CaseListProps {
  readonly cases: readonly Case[]
  /** Nome curto da solução de cada serviço (slug do serviço -> nome curto da solução). */
  readonly solucaoDoServico: Readonly<Record<string, string>>
  readonly textos: Portfolio['caso']
}

/** Cases reais documentados (página Portfólio). Cada card tem âncora para a Home linkar direto. */
export function CaseList({ cases, solucaoDoServico, textos }: CaseListProps) {
  return (
    <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
      {cases.map((study, index) => (
        <CaseCard key={study.slug} study={study} index={index} solucaoDoServico={solucaoDoServico} textos={textos} />
      ))}
    </ul>
  )
}

interface ClientsGridProps {
  readonly clientes: readonly Cliente[]
  /** "Logo {nome}" (content/site.json). */
  readonly rotuloLogo: string
  /** Convite no último lugar da grade. */
  readonly convite?: Portfolio['convite']
}

/**
 * "Quem confia em nossas soluções": a grade de logos do slide do portfólio.
 * Só o logo e o nome (o segmento fica em clientes.json, `segmento`).
 */
export function ClientsGrid({ clientes, rotuloLogo, convite }: ClientsGridProps) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {clientes.map((client) => (
        <li
          key={client.slug}
          className="flex flex-col items-center gap-2 rounded-[20px] bg-white p-3 text-center ring-1 ring-line transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-28px_rgb(12_63_81/0.6)]"
        >
          <span className="relative flex h-[72px] w-full items-center justify-center px-2">
            {client.logo ? (
              <Image
                src={client.logo}
                alt={preencher(rotuloLogo, { nome: client.nome })}
                fill
                sizes="160px"
                className="object-contain px-2"
              />
            ) : null}
          </span>
          <span className="text-[13px] leading-tight font-semibold text-petrol-900">{client.nome}</span>
        </li>
      ))}
      {convite ? (
        // O último lugar da grade vira convite (37 clientes deixavam um cartão sozinho na última linha)
        <li className="flex">
          <SectionLink
            section="diagnostico"
            className="group flex w-full flex-col items-center justify-center gap-1.5 rounded-[20px] border-2 border-dashed border-azul-400/60 bg-sky-50 p-3 text-center transition-colors hover:border-azul-600 hover:bg-sky-100"
          >
            <span className="text-[15px] leading-tight font-bold text-petrol-900">{convite.titulo}</span>
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-azul-800">
              {convite.acao}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </span>
          </SectionLink>
        </li>
      ) : null}
    </ul>
  )
}

interface CaseCardProps {
  readonly study: Case
  readonly index: number
  readonly solucaoDoServico: Readonly<Record<string, string>>
  readonly textos: Portfolio['caso']
}

export function CaseCard({ study, index, solucaoDoServico, textos }: CaseCardProps) {
  const pillarNames = [
    ...new Set(study.servicos.map((slug) => solucaoDoServico[slug]).filter((nome): nome is string => Boolean(nome))),
  ]

  return (
    <li
      id={`case-${study.slug}`}
      className="group relative flex scroll-mt-[calc(var(--nav-h)+16px)] flex-col gap-6 overflow-hidden rounded-[28px] bg-white p-[clamp(22px,2.6vw,34px)] text-petrol-900 shadow-[0_30px_60px_-34px_rgb(0_0_0/0.55)] transition-transform duration-300 ease-out hover:-translate-y-1"
    >
      <span
        aria-hidden="true"
        className="font-wide pointer-events-none absolute -top-5 right-4 text-[clamp(120px,12vw,184px)] leading-none text-sky-100 transition-transform duration-500 group-hover:-translate-y-1"
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="relative flex flex-wrap gap-2">
        {pillarNames.map((name) => (
          <span key={name} className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-azul-800">
            {name}
          </span>
        ))}
      </div>
      <h3 className="relative m-0 max-w-[22ch] text-[clamp(22px,2.1vw,28px)] leading-tight font-bold tracking-[-0.015em]">
        {study.titulo}
      </h3>
      <div className="relative flex flex-col gap-3">
        <p className="m-0 text-sm font-semibold text-ink-600">{textos.construido}</p>
        <ul className="m-0 flex flex-col gap-2.5 p-0">
          {study.destaques.map((item) => (
            <li key={item} className="flex items-center gap-3 text-[15px] text-ink-700">
              <span
                aria-hidden="true"
                className="flex size-6 items-center justify-center rounded-full bg-petrol-900 text-white"
              >
                <Check className="size-3.5" strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <SectionLink
        section="diagnostico"
        className="relative mt-auto inline-flex w-fit items-center gap-2 rounded-full py-1 font-semibold text-azul-800 hover:text-petrol-900"
      >
        {textos.quero}
        <ArrowUpRight className="size-4" aria-hidden="true" />
        <span className="sr-only">: {study.titulo}</span>
      </SectionLink>
    </li>
  )
}
