/**
 * Endereços do site em um lugar só: componentes e páginas usam estes helpers, nunca caminhos soltos.
 * Rótulos de menu e rodapé ficam em content/site.json; aqui ficam só os caminhos que o código monta.
 */
export const ROTAS = {
  inicio: '/',
  /** Índice das soluções (antes /servicos, que agora redireciona para cá). */
  solucoes: '/solucoes',
  quemSomos: '/quem-somos',
  portfolio: '/portfolio',
  contato: '/contato',
  processoSeletivo: '/processo-seletivo',
  materiais: '/materiais',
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

/**
 * Endereço de um serviço: o bloco dele dentro da página da solução (/solucoes/<solução>#<serviço>).
 * Serviço não tem página própria; a âncora é o próprio slug do serviço.
 */
export function rotaServico(servico: { readonly slug: string; readonly solucao: string }): string {
  return `${rotaSolucao(servico.solucao)}#${servico.slug}`
}

/**
 * ids fixos da página de uma solução. Um serviço não pode ter um slug igual a um deles, porque o slug do
 * serviço vira o id do bloco (o content:check confere).
 */
export const IDS_DA_PAGINA_DE_SOLUCAO = [
  'conteudo',
  'pagina-titulo',
  'menu-mobile',
  'cta-titulo',
  'dores-titulo',
  'dores-lista',
  'servicos-da-solucao',
  'servicos-titulo',
  'gargalos-da-solucao',
  'gargalos-titulo',
  'outras-titulo',
] as const
