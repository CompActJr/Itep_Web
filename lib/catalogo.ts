import type { Servico, Solucao } from '@/lib/content/schemas'

/** slug do serviço -> nome do serviço (linha "Solução da ITEP Jr.: ..." do painel de gargalos). */
export function mapaNomesDosServicos(servicos: readonly Servico[]): Record<string, string> {
  return Object.fromEntries(servicos.map((servico) => [servico.slug, servico.nome]))
}

/** slug do serviço -> nome curto da solução a que ele pertence (etiquetas dos cases). */
export function mapaSolucaoDoServico(
  servicos: readonly Servico[],
  solucoes: readonly Solucao[],
): Record<string, string> {
  const nomes = new Map(solucoes.map((solucao) => [solucao.slug, solucao.nomeCurto]))
  return Object.fromEntries(
    servicos.flatMap((servico) => {
      const nome = nomes.get(servico.solucao)
      return nome ? [[servico.slug, nome] as const] : []
    }),
  )
}
