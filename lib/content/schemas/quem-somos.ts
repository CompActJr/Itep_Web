import { z } from 'zod'
import { documentoBase, imagemSchema, itemBase, seoSchema, slugSchema, texto } from './comum'

/** Página Quem somos e membros da equipe. */

/** Membros da equipe, agrupados por `diretoria` (slug de um tópico em `quem-somos.json`, diretorias.itens). */
export const membroSchema = itemBase.extend({
  nome: texto,
  cargo: texto,
  /** Slug do tópico do Quem Somos a que o membro pertence (ex.: presidente, marketing). */
  diretoria: slugSchema.nullable(),
  /** `null` enquanto a ITEP não enviar o retrato (o card mostra o espaço reservado). */
  foto: imagemSchema.nullable(),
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
  /** Seção "Nossa cultura": apoio e parágrafos separados por linha em branco. */
  cultura: z.object({
    titulo: texto,
    apoio: texto,
    texto: texto,
    /** `true` = texto de exemplo, ainda sem aprovação da ITEP Jr. */
    provisorio: z.boolean(),
  }),
  /**
   * Seção "Quem somos": os tópicos (diretorias) do time. Os membros ficam em content/membros.json (ou na
   * coleção `membros` na Fase 2) e apontam para o slug do tópico no campo `diretoria`.
   */
  diretorias: z.object({
    titulo: texto,
    apoio: texto,
    /** Nome curto da foto reservada do membro (aparece no espaço reservado). */
    rotuloFoto: texto,
    /** Cena e tamanho da foto do membro (vai no title do espaço reservado). */
    especificacaoFoto: texto,
    itens: z.array(itemBase.extend({ nome: texto, resumo: texto })),
  }),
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
