import { z } from 'zod'
import type { FormularioContatoTextos, Home } from '@/lib/content/schemas'

/**
 * Schemas dos formulários do site. O mesmo schema valida no navegador (react-hook-form) e na rota da API,
 * com as mensagens de erro vindas do conteúdo.
 */

/** Valor do campo "principal gargalo" para quem não se reconhece em nenhum gargalo da lista. */
export const OUTRO_GARGALO = 'outro'

const digitos = (valor: string) => valor.replace(/\D/g, '')

export function criarSchemaContato(erros: FormularioContatoTextos['erros'], gargalos: readonly string[]) {
  const opcoes = new Set([...gargalos, OUTRO_GARGALO])
  return z.object({
    nome: z.string().trim().min(2, erros.nome),
    empresa: z.string().trim().min(2, erros.empresa),
    whatsapp: z
      .string()
      .trim()
      .refine((valor) => [10, 11, 12, 13].includes(digitos(valor).length), erros.whatsapp),
    email: z.email(erros.email),
    gargalo: z.string().refine((valor) => opcoes.has(valor), erros.gargalo),
    mensagem: z.string().trim().max(600, erros.mensagem),
    consentimento: z.boolean().refine((valor) => valor, erros.consentimento),
    /** Campo-armadilha: invisível para as pessoas, só robô preenche. Quem recusa é a rota. */
    assunto: z.string(),
  })
}

export type SchemaContato = ReturnType<typeof criarSchemaContato>
export type ContatoValores = z.input<SchemaContato>
export type PedidoDeContato = z.output<SchemaContato>

export function criarSchemaMaterial(
  textos: Pick<Home['materiais']['formulario'], 'erroEmail'>,
  materiais: readonly string[],
) {
  const opcoes = new Set(materiais)
  return z.object({
    email: z.email(textos.erroEmail),
    material: z.string().refine((valor) => opcoes.has(valor)),
  })
}

/** Resposta das rotas de formulário. */
export type RespostaFormulario =
  | { readonly ok: true; readonly protocolo: string }
  | { readonly ok: false; readonly erros: Readonly<Record<string, readonly string[] | undefined>> }

/** Estados de envio modelados como união discriminada. */
export type EstadoEnvio<TSucesso> =
  | { readonly status: 'idle' }
  | { readonly status: 'submitting' }
  | { readonly status: 'error' }
  | ({ readonly status: 'success' } & TSucesso)
