import { ROTAS } from '@/lib/rotas'

export const runtime = 'nodejs'

/**
 * /servicos virou /solucoes (mapa de dois níveis, dez/2026). Redirecionamento permanente (301) para quem
 * tem o endereço antigo salvo ou indexado.
 */
export function GET() {
  return new Response(null, { status: 301, headers: { Location: ROTAS.solucoes } })
}
