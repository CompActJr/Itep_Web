import { z } from 'zod'
import { documentoBase, itemBase, seoSchema, texto } from './comum'

/**
 * Página do Processo Seletivo (content/processo-seletivo.json).
 *
 * Para abrir ou fechar as inscrições, mude só `inscricoes`:
 * - `situacao`: "em-breve", "abertas" ou "encerradas";
 * - `formulario`: link do formulário da edição (obrigatório quando "abertas");
 * - `periodo`: ex.: "02/03 a 14/03" (obrigatório quando "abertas"), ou null enquanto a ITEP não divulgar;
 * - `encerramento`: último dia no formato AAAA-MM-DD, liga a contagem regressiva quando "abertas" (ou null).
 * Os textos de cada situação ficam em `inscricoes.estados`.
 */

export const situacaoInscricaoSchema = z.enum(['em-breve', 'abertas', 'encerradas'])

const estadoSchema = z.object({ selo: texto, titulo: texto, texto: texto })

const inscricoesSchema = z
  .object({
    situacao: situacaoInscricaoSchema,
    formulario: z
      .string()
      .regex(/^https:\/\//, 'Use o link completo, começando com https://')
      .nullable(),
    periodo: texto.nullable(),
    encerramento: z.iso.date().nullable(),
    contagem: z.object({ dias: texto, umDia: texto, hoje: texto }),
    rotuloPeriodo: texto,
    periodoPendente: texto,
    estados: z.object({ 'em-breve': estadoSchema, abertas: estadoSchema, encerradas: estadoSchema }),
  })
  .refine((inscricoes) => inscricoes.situacao !== 'abertas' || inscricoes.periodo !== null, {
    message: 'Com as inscrições "abertas", informe o "periodo" (ex.: "02/03 a 14/03").',
    path: ['periodo'],
  })
  .refine((inscricoes) => inscricoes.situacao !== 'abertas' || inscricoes.formulario !== null, {
    message: 'Com as inscrições "abertas", informe o link em "formulario".',
    path: ['formulario'],
  })

/** Cabeçalho comum das seções da página. `provisorio: true` = ainda sem aprovação da ITEP Jr. */
const blocoBase = z.object({ titulo: texto, provisorio: z.boolean() })

const itemComTexto = itemBase.extend({ titulo: texto, texto: texto })

export const iconeCondicaoSchema = z.enum(['gratuito', 'cursos', 'requisitos', 'suporte'])

export const processoSeletivoSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  apoio: texto,
  acoes: z.object({ inscrever: texto, instagram: texto, etapas: texto, valores: texto }),
  inscricoes: inscricoesSchema,
  condicoes: blocoBase.extend({ itens: z.array(itemComTexto.extend({ icone: iconeCondicaoSchema })) }),
  motivos: blocoBase.extend({ itens: z.array(itemComTexto) }),
  /** `aviso`: texto mostrado abaixo das etapas enquanto a lista não está completa (null quando estiver). */
  etapas: blocoBase.extend({ itens: z.array(itemComTexto), aviso: texto.nullable() }),
  perguntas: blocoBase.extend({ itens: z.array(itemBase.extend({ pergunta: texto, resposta: texto })) }),
  convite: z.object({ publico: texto, titulo: texto, lema: texto, lemaDestaque: texto }),
  provisorio: z.boolean(),
})

export type ProcessoSeletivo = z.infer<typeof processoSeletivoSchema>
