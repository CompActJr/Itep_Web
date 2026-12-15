import type { Metrica } from '@/lib/content/schemas'
import { anosDesde } from '@/lib/text'

/** Métrica pronta para exibir: o que é calculado (anos de mercado) já vem resolvido do servidor. */
export interface MetricaResolvida {
  readonly slug: string
  /** Número que anima na contagem (`anos` e `numero`); `null` para métricas de texto. */
  readonly valor: number | null
  readonly prefixo: string
  /** Texto exibido como está (métricas de texto). */
  readonly exibicao: string
  readonly rotulo: string
  readonly visual: Metrica['visual']
  readonly legendaInicio: string
  readonly legendaFim: string
  /** Régua da linha do tempo: do ano de fundação até o ano atual. */
  readonly anoInicial: number
  readonly anoFinal: number
}

/**
 * Resolve as métricas da Home para a data de hoje. Roda no servidor; o site é regenerado uma vez por dia
 * (revalidate no layout), então "anos de mercado" vira sozinho no aniversário da fundação.
 */
export function resolverMetricas(
  metricas: readonly Metrica[],
  fundacao: string,
  agora: Date = new Date(),
): MetricaResolvida[] {
  const anoInicial = Number(fundacao.slice(0, 4))
  return [...metricas]
    .sort((a, b) => a.ordem - b.ordem)
    .map((metrica) => ({
      slug: metrica.slug,
      valor:
        metrica.tipo === 'anos' ? anosDesde(fundacao, agora) : metrica.tipo === 'numero' ? (metrica.valor ?? 0) : null,
      prefixo: metrica.prefixo ?? '',
      exibicao: metrica.exibicao ?? '',
      rotulo: metrica.rotulo,
      visual: metrica.visual,
      legendaInicio: metrica.legendaInicio ?? '',
      legendaFim: metrica.legendaFim ?? '',
      anoInicial,
      anoFinal: agora.getFullYear(),
    }))
}
