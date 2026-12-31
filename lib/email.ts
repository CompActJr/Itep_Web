import 'server-only'
import type { PedidoDeContato } from '@/lib/formularios'

/**
 * Envio de e-mail pelo Resend (https://resend.com/docs/api-reference/emails/send-email).
 * Roda só no servidor: a chave da API nunca pode chegar ao navegador.
 */

const URL_DO_RESEND = 'https://api.resend.com/emails'
const TEMPO_LIMITE_MS = 10_000

function lerVariavel(nome: 'RESEND_API_KEY' | 'CONTATO_EMAIL_REMETENTE' | 'CONTATO_EMAIL_DESTINO'): string {
  const valor = process.env[nome]
  if (!valor) {
    throw new Error(`${nome} não está definida. Copie .env.example para .env.local e preencha.`)
  }
  return valor
}

interface DadosDoEmail {
  readonly pedido: PedidoDeContato
  readonly protocolo: string
  /** Nome do gargalo como aparece na tela (o pedido guarda só o slug). */
  readonly rotuloDoGargalo: string
}

function montarTexto({ pedido, protocolo, rotuloDoGargalo }: DadosDoEmail): string {
  return [
    `Protocolo: ${protocolo}`,
    `Nome: ${pedido.nome}`,
    `Empresa: ${pedido.empresa}`,
    `WhatsApp: ${pedido.whatsapp}`,
    `E-mail: ${pedido.email}`,
    `Principal gargalo: ${rotuloDoGargalo}`,
    '',
    'Mensagem:',
    pedido.mensagem || '(não preenchida)',
  ].join('\n')
}

/** Envia o pedido de contato para a equipe. Lança um erro se o Resend não aceitar o e-mail. */
export async function enviarPedidoDeContato(dados: DadosDoEmail): Promise<void> {
  const { pedido, protocolo } = dados

  const resposta = await fetch(URL_DO_RESEND, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${lerVariavel('RESEND_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: lerVariavel('CONTATO_EMAIL_REMETENTE'),
      to: lerVariavel('CONTATO_EMAIL_DESTINO'),
      // "Responder" no e-mail vai direto para o visitante
      reply_to: pedido.email,
      // Assunto precisa ficar em uma linha só
      subject: `[Site] ${protocolo}: ${pedido.empresa}`.replace(/\s+/g, ' '),
      text: montarTexto(dados),
    }),
    signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
  })

  if (!resposta.ok) {
    throw new Error(`Resend recusou o e-mail (${resposta.status}): ${await resposta.text()}`)
  }
}
