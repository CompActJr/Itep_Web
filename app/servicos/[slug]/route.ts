import { getServicoBySlug } from '@/lib/content'
import { ROTAS, rotaServico } from '@/lib/rotas'

export const runtime = 'nodejs'

interface RouteProps {
  readonly params: Promise<{ slug: string }>
}

/**
 * Serviço não tem mais página própria: /servicos/<serviço> vira o bloco dele na página da solução
 * (/solucoes/<solução>#<serviço>), com redirecionamento permanente (301). O destino sai do conteúdo, então
 * um serviço que mudar de solução na Fase 2 continua redirecionando certo. Slug que não existe vai para o
 * índice das soluções com um redirecionamento temporário (307), para não fixar um endereço errado.
 */
export async function GET(_request: Request, { params }: RouteProps) {
  const servico = await getServicoBySlug((await params).slug)
  if (!servico) return new Response(null, { status: 307, headers: { Location: ROTAS.solucoes } })
  return new Response(null, { status: 301, headers: { Location: rotaServico(servico) } })
}
