import { z } from 'zod'
import { documentoBase, seoSchema, texto } from './comum'

/** Página Contato e os textos do formulário de diagnóstico (usado também na Home). */

export const formularioContatoTextosSchema = z.object({
  campos: z.object({ nome: texto, empresa: texto, whatsapp: texto, email: texto, gargalo: texto, mensagem: texto }),
  placeholders: z.object({ whatsapp: texto, email: texto }),
  outroDesafio: texto,
  consentimento: z.object({ antes: texto, link: texto, depois: z.string() }),
  enviar: texto,
  enviando: texto,
  erroEnvio: texto,
  erros: z.object({
    nome: texto,
    empresa: texto,
    whatsapp: texto,
    email: texto,
    gargalo: texto,
    mensagem: texto,
    consentimento: texto,
  }),
  sucesso: z.object({
    titulo: texto,
    texto: texto,
    protocolo: texto,
    gargalo: texto,
    whatsapp: texto,
    whatsappMensagem: texto,
    novo: texto,
  }),
})

export const contatoSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  apoio: texto,
  canais: z.object({ titulo: texto, whatsapp: texto, email: texto, horario: texto, endereco: texto }),
  formulario: formularioContatoTextosSchema,
})

export type FormularioContatoTextos = z.infer<typeof formularioContatoTextosSchema>
export type Contato = z.infer<typeof contatoSchema>
