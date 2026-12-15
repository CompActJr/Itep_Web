import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { SolutionIcon } from '@/components/brand/IconTile'
import { cn } from '@/lib/cn'
import type { Solucao } from '@/lib/content/schemas'
import { ROTAS, rotaSolucao } from '@/lib/rotas'

interface SolutionShortcutsProps {
  readonly solucoes: readonly Solucao[]
  readonly rotulo: string
  readonly todosServicos: string
  readonly className?: string
}

/**
 * A antiga seção "Nossas soluções" da Home virou esta linha dentro dos gargalos.
 * Quem não se reconhece em nenhum gargalo ainda entra pela área; o catálogo completo fica em Serviços.
 */
export function SolutionShortcuts({ solucoes, rotulo, todosServicos, className }: SolutionShortcutsProps) {
  return (
    <nav aria-labelledby="atalhos-solucoes" className={cn('flex flex-col gap-3', className)}>
      <p id="atalhos-solucoes" className="m-0 text-sm font-semibold text-mist-300">
        {rotulo}
      </p>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {solucoes.map((solucao) => (
          <li key={solucao.slug}>
            <Link
              href={rotaSolucao(solucao.slug)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/8 py-1 pr-4 pl-1 text-sm font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/15 hover:ring-white/30"
            >
              <SolutionIcon icon={solucao.icone} className="size-9" />
              {solucao.nomeCurto}
            </Link>
          </li>
        ))}
        <li>
          <Link
            href={ROTAS.servicos}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-sky-300 hover:text-white"
          >
            {todosServicos}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </li>
      </ul>
    </nav>
  )
}
