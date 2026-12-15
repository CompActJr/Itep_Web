import { randomBytes } from 'node:crypto'
import { z } from 'zod'
import { getContato, getGargalos } from '@/lib/content'
import { criarSchemaContato, type RespostaFormulario } from '@/lib/formularios'

// Lê o conteúdo (que na Fase 2 vem do MongoDB): sempre no runtime Node, nunca no Edge.
export const runtime = 'nodejs'

/** Protocolo curto para o visitante citar no WhatsApp (ex.: ITEP-7K2Q9F). */
function gerarProtocolo(): string {
  return `ITEP-${randomBytes(4).toString('hex').slice(0, 6).toUpperCase()}`
}

/**
 * Recebe o formulário de diagnóstico/contato.
 *
 * Fase 1: só valida com o mesmo schema zod do formulário e responde OK. NADA é enviado nem guardado.
 * O ponto de integração (e-mail, CRM ou a coleção de leads da Fase 2) é o comentário "Integração" abaixo.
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

  const [contato, gargalos] = await Promise.all([getContato(), getGargalos()])
  const schema = criarSchemaContato(
    contato.formulario.erros,
    gargalos.map((gargalo) => gargalo.slug),
  )
  const resultado = schema.safeParse(corpo)
  if (!resultado.success) {
    return Response.json(
      { ok: false, erros: z.flattenError(resultado.error).fieldErrors } satisfies RespostaFormulario,
      { status: 422 },
    )
  }

  // Integração: aqui entra o envio do pedido (resultado.data) quando a ITEP decidir o destino.
  // Até lá, não ligar este formulário a nenhum serviço de envio.

  return Response.json({ ok: true, protocolo: gerarProtocolo() } satisfies RespostaFormulario)
}
