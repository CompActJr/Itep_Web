import { z } from 'zod'
import { getHome, getMateriais } from '@/lib/content'
import { criarSchemaMaterial, type RespostaFormulario } from '@/lib/formularios'

// Lê o conteúdo (que na Fase 2 vem do MongoDB): sempre no runtime Node, nunca no Edge.
export const runtime = 'nodejs'

/**
 * Recebe o pedido de material gratuito (e-mail + slug do material).
 *
 * Fase 1: só valida e responde OK. NADA é enviado nem guardado. Na Fase 2 o pedido vira um lead no Painel e
 * o material passa a ser enviado de verdade.
 */
export async function POST(request: Request): Promise<Response> {
  let corpo: unknown
  try {
    corpo = await request.json()
  } catch {
    return Response.json({ ok: false, erros: { corpo: ['JSON inválido.'] } } satisfies RespostaFormulario, {
      status: 400,
    })
  }

  const [home, materiais] = await Promise.all([getHome(), getMateriais()])
  const schema = criarSchemaMaterial(
    home.materiais.formulario,
    materiais.map((material) => material.slug),
  )
  const resultado = schema.safeParse(corpo)
  if (!resultado.success) {
    return Response.json(
      { ok: false, erros: z.flattenError(resultado.error).fieldErrors } satisfies RespostaFormulario,
      { status: 422 },
    )
  }

  return Response.json({ ok: true, protocolo: `material-${resultado.data.material}` } satisfies RespostaFormulario)
}
