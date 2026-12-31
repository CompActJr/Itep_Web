import { z } from 'zod'
import { documentoBase, secaoDeTextoSchema, seoSchema, texto } from './comum'

/** Política de Privacidade (content/politica-de-privacidade.json). */

export const politicaPrivacidadeSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  apoio: texto,
  provisorio: z.boolean(),
  atualizadaEm: z.iso.date().nullable(),
  /** "Atualizada em {data}" */
  rotuloAtualizacao: texto,
  secoes: z.array(secaoDeTextoSchema),
})

export type PoliticaPrivacidade = z.infer<typeof politicaPrivacidadeSchema>
