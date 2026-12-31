import { z } from 'zod'
import { caminhoImagemSchema, documentoBase, imagemSchema, itemBase, seoSchema, slugSchema, texto } from './comum'

/** Página Quem somos e membros da equipe. */

/** Membros da equipe (página prevista na Fase 2). */
export const membroSchema = itemBase.extend({
  nome: texto,
  cargo: texto,
  diretoria: z.string().nullable(),
  foto: caminhoImagemSchema.nullable(),
  linkedin: z.url().nullable(),
})

const fotoDaTripulacaoSchema = itemBase.extend({
  /** `null` = espaço reservado (a ITEP ainda vai enviar a foto). */
  imagem: imagemSchema.nullable(),
  rotulo: texto,
  especificacao: z.string().nullable(),
  legenda: z.string().nullable(),
})

export const iconeValorSchema = z.enum(['crew', 'rocket', 'fuel', 'plane', 'pride'])

export const quemSomosSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  introducao: texto,
  acoes: z.object({ agendar: texto, valores: texto, conhecer: texto }),
  equipe: imagemSchema.extend({ legenda: texto }),
  tripulacao: z.object({ titulo: texto, fotos: z.array(fotoDaTripulacaoSchema) }),
  diferencial: z.object({
    titulo: texto,
    itens: z.array(itemBase.extend({ titulo: texto, texto: texto })),
    /** Slugs que já aparecem nos cartões de números da página. */
    ocultarNaPagina: z.array(slugSchema),
  }),
  valores: z.object({
    titulo: texto,
    itens: z.array(itemBase.extend({ icone: iconeValorSchema, titulo: texto, texto: texto, resumo: texto })),
  }),
  processoSeletivo: z.object({
    publico: texto,
    titulo: texto,
    acao: texto,
    instagram: texto,
    lema: texto,
    lemaDestaque: texto,
  }),
})

export type Membro = z.infer<typeof membroSchema>
export type IconeValor = z.infer<typeof iconeValorSchema>
export type QuemSomos = z.infer<typeof quemSomosSchema>
