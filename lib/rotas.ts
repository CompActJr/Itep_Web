/**
 * Endereços do site em um lugar só: componentes e páginas usam estes helpers, nunca caminhos soltos.
 * Rótulos de menu e rodapé ficam em content/site.json; aqui ficam só os caminhos que o código monta.
 */
export const ROTAS = {
  inicio: '/',
  servicos: '/servicos',
  quemSomos: '/quem-somos',
  portfolio: '/portfolio',
  contato: '/contato',
  processoSeletivo: '/processo-seletivo',
  privacidade: '/politica-de-privacidade',
} as const

/** Seções da Home que recebem âncora (#id). */
export type SecaoDaHome = 'inicio' | 'gargalos' | 'como-funciona' | 'quem-somos' | 'cases' | 'materiais' | 'diagnostico'

/** Âncora de uma seção da Home que funciona de qualquer página. */
export function rotaSecao(secao: SecaoDaHome): string {
  return `/#${secao}`
}

export function rotaSolucao(slug: string): string {
  return `/solucoes/${slug}`
}

export function rotaServico(slug: string): string {
  return `/servicos/${slug}`
}
