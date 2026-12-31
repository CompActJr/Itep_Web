import { z } from 'zod'
import { caminhoImagemSchema, documentoBase, itemBase, seoSchema, slugSchema, texto } from './comum'

/** Cases, depoimentos, clientes e a página Portfólio. */

export const caseSchema = itemBase.extend({
  titulo: texto,
  cliente: z.string().nullable(),
  servicos: z.array(slugSchema),
  destaques: z.array(texto),
})

export const depoimentoSchema = itemBase.extend({
  pessoa: texto,
  cargo: z.string().nullable(),
  empresa: texto,
  /** Trecho literal, quando existe. Nunca inventar. */
  citacao: z.string().nullable(),
  /** Resumo em terceira pessoa do que o cliente destacou. */
  resumo: texto,
})

export const clienteSchema = itemBase.extend({
  nome: texto,
  segmento: z.string().nullable(),
  logo: caminhoImagemSchema.nullable(),
  servico: slugSchema.nullable(),
})

export const portfolioSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  apoio: texto,
  acoes: z.object({ agendar: texto, verCases: texto }),
  numeros: z.object({
    clientesRotulo: texto,
    logosRotulo: texto,
    /** Clientes cujas logos aparecem empilhadas na abertura. */
    logos: z.array(slugSchema),
    /** Métricas da Home (slug em home.json, prova.metricas) repetidas na abertura. */
    metricas: z.array(slugSchema),
  }),
  casesTitulo: texto,
  caso: z.object({ construido: texto, quero: texto }),
  depoimentosTitulo: texto,
  depoimentos: z.object({ listaTitulo: texto, resumoSelo: texto }),
  clientesTitulo: texto,
  convite: z.object({ titulo: texto, acao: texto }),
})

export type Case = z.infer<typeof caseSchema>
export type Depoimento = z.infer<typeof depoimentoSchema>
export type Cliente = z.infer<typeof clienteSchema>
export type Portfolio = z.infer<typeof portfolioSchema>
