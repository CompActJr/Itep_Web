import type { Gargalo, Servico, Solucao } from '@/lib/content/schemas'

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

/** slug do serviço -> gargalos em que ele aparece (linha "Ajuda a resolver" do bloco do serviço). */
export function mapaGargalosDoServico(
  servicos: readonly Servico[],
  gargalos: readonly Gargalo[],
): Record<string, readonly Pick<Gargalo, 'slug' | 'rotulo'>[]> {
  return Object.fromEntries(
    servicos.map((servico) => [
      servico.slug,
      gargalos
        .filter((gargalo) => gargalo.servicos.includes(servico.slug))
        .map(({ slug, rotulo }) => ({ slug, rotulo })),
    ]),
  )
}
