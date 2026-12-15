'use client'

import type { ComponentType } from 'react'
import { DataVisual } from './DataVisual'
import { CashVisual, PriceVisual } from './FinanceVisuals'
import { LayoutVisual, ProcessVisual, StockVisual } from './OperationsVisuals'
import type { VisualProps } from './shared'
import { StrategyVisual } from './StrategyVisual'

/**
 * Desenho de cada gargalo, pelo slug em content/gargalos.json.
 * Os rótulos curtos dentro dos desenhos (ex.: "pedido", "custo fixo") fazem parte da ilustração, como o
 * texto de uma imagem: a posição de cada um depende do desenho. A descrição acessível vem do conteúdo.
 */
const DESENHOS: Readonly<Record<string, ComponentType<VisualProps>>> = {
  preco: PriceVisual,
  caixa: CashVisual,
  processos: ProcessVisual,
  estoque: StockVisual,
  layout: LayoutVisual,
  direcao: StrategyVisual,
  dados: DataVisual,
}

interface BottleneckVisualProps extends VisualProps {
  readonly slug: string
}

export function BottleneckVisual({ slug, ...props }: BottleneckVisualProps) {
  const Desenho = DESENHOS[slug]
  if (!Desenho) {
    // Gargalo cadastrado sem desenho próprio (Fase 2): só a descrição, sobre o fundo do quadro
    return (
      <p className="m-0 flex h-full items-center justify-center p-6 text-center text-sm leading-snug text-ink-600">
        {props.mode === 'antes' ? props.descricao.antes : props.descricao.depois}
      </p>
    )
  }
  return <Desenho {...props} />
}
