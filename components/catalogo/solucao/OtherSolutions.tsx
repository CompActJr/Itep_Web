import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { SolutionIcon } from '@/components/brand/IconTile'
import type { Solucao } from '@/lib/content/schemas'
import { rotaSolucao } from '@/lib/rotas'

interface OtherSolutionsProps {
  /** As outras soluções (sem a solução da página). */
  readonly solucoes: readonly Solucao[]
  readonly titulo: string
}

/** Fechamento da página de solução: atalhos para as outras soluções. */
export function OtherSolutions({ solucoes, titulo }: OtherSolutionsProps) {
  return (
    <section aria-labelledby="outras-titulo" className="bg-white py-[clamp(48px,5vw,80px)]">
      <div className="container-site flex flex-col gap-5">
        <h2 id="outras-titulo" className="m-0 font-sans text-sm font-bold tracking-[0.08em] text-ink-600 uppercase">
          {titulo}
        </h2>
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {solucoes.map((item) => (
            <li key={item.slug} className="flex">
              <Link
                href={rotaSolucao(item.slug)}
                className="group flex w-full items-center gap-3 rounded-[20px] bg-paper p-3 pr-4 transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-sky-100"
              >
                <SolutionIcon icon={item.icone} className="size-11" />
                <span className="flex-1 text-[15px] leading-snug font-semibold text-petrol-900">{item.nome}</span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-azul-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
