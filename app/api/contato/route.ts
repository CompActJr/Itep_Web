import { randomBytes } from 'node:crypto'
import { z } from 'zod'
import { getContato, getGargalos } from '@/lib/content'
import { enviarPedidoDeContato } from '@/lib/email'
import { criarSchemaContato, type RespostaFormulario } from '@/lib/formularios'
import { dentroDoLimite, ipDaRequisicao } from '@/lib/limite'

// Lê o conteúdo (que na Fase 2 vem do MongoDB): sempre no runtime Node, nunca no Edge.
export const runtime = 'nodejs'

/** Protocolo curto para o visitante citar no WhatsApp (ex.: ITEP-7K2Q9F). */
function gerarProtocolo(): string {
  return `ITEP-${randomBytes(4).toString('hex').slice(0, 6).toUpperCase()}`
}

/**
 * Recebe o formulário de diagnóstico/contato.
 *
 * Valida com o mesmo schema zod do formulário e envia o pedido por e-mail (lib/email.ts). Só responde OK se o
 * serviço de e-mail aceitar; o pedido não fica guardado no site.
 *
 * Contra spam: recusa quem preenche o campo-armadilha e limita os envios por IP (lib/limite.ts). A recusa vira a
 * mensagem de erro comum, com o WhatsApp como saída, para uma pessoa barrada por engano não achar que enviou.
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

  const pedido = resultado.data
  const recusar = (status: number) =>
    Response.json({ ok: false, erros: { envio: [contato.formulario.erroEnvio] } } satisfies RespostaFormulario, {
      status,
    })

  if (pedido.assunto) {
    console.warn('Pedido de contato recusado: campo-armadilha preenchido.')
    return recusar(400)
  }
  if (!dentroDoLimite(ipDaRequisicao(request))) {
    console.warn('Pedido de contato recusado: limite de envios por IP.')
    return recusar(429)
  }

  const protocolo = gerarProtocolo()
  // Sem correspondência na lista, só pode ser OUTRO_GARGALO: o schema já recusou qualquer outro valor
  const rotuloDoGargalo =
    gargalos.find((gargalo) => gargalo.slug === pedido.gargalo)?.rotulo ?? contato.formulario.outroDesafio

  try {
    await enviarPedidoDeContato({ pedido, protocolo, rotuloDoGargalo })
  } catch (erro) {
    // O detalhe fica só no log do servidor; o visitante recebe a mensagem genérica do conteúdo
    console.error(`Falha ao enviar o pedido ${protocolo}:`, erro)
    return recusar(502)
  }

  return Response.json({ ok: true, protocolo } satisfies RespostaFormulario)
}
