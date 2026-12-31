import { z } from 'zod'
import { documentoBase, itemBase, seoSchema, slugSchema, texto } from './comum'

/**
 * Catálogo: soluções (as gestões), serviços, gargalos e os textos fixos do índice, da página de solução e do
 * bloco de serviço (content/catalogo.json).
 */

export const iconeSolucaoSchema = z.enum(['chess', 'report', 'money', 'data', 'flow'])

export const solucaoSchema = itemBase.extend({
  nome: texto,
  nomeCurto: texto,
  icone: iconeSolucaoSchema,
  /** Frase de abertura, derivada do bloco "PARA EMPRESAS QUE" do Portfólio de Serviços. */
  resumo: texto,
  /** Texto do portfólio, mostrado em "Ver descrição completa". */
  dores: z.array(texto).min(1),
  /** Uma linha por dor (até 12 palavras), mostrada por padrão. */
  doresResumo: z.array(texto).min(1),
})

export const servicoSchema = itemBase.extend({
  nome: texto,
  /** Slug da solução a que o serviço pertence. */
  solucao: slugSchema,
  /** Uma linha (até 10 palavras), mostrada por padrão. */
  resumo: texto,
  /** Ferramentas ou escopo, como no portfólio (lista não exaustiva). */
  ferramentas: texto,
  /**
   * Descrição completa, mostrada no bloco do serviço (parágrafos separados por uma linha em branco).
   * `null` enquanto a ITEP não enviar: o bloco mostra o aviso `servico.descricaoPendente` de catalogo.json.
   */
  descricao: z.string().nullable(),
})

export const iconeEntregavelSchema = z.enum([
  'calculator',
  'percent',
  'target',
  'wallet',
  'layers',
  'calendar',
  'map',
  'workflow',
  'gauge',
  'chart',
  'package',
  'trending',
  'route',
  'grid',
  'ruler',
  'search',
  'flag',
  'scale',
])

export const gargaloSchema = itemBase.extend({
  rotulo: texto,
  sintoma: texto,
  solucao: slugSchema,
  servicos: z.array(slugSchema).min(1),
  antes: texto,
  depois: texto,
  entregaveis: z.array(itemBase.extend({ icone: iconeEntregavelSchema, rotulo: texto, legenda: texto })).length(3),
  /**
   * Descrição do desenho do gargalo para leitores de tela (Antes e Depois). O desenho em si fica em
   * components/blocos/gargalos/visuals/ (um por slug); gargalo novo sem desenho mostra só o texto.
   */
  visual: z.object({ antes: texto, depois: texto }),
})

export const catalogoSchema = documentoBase.extend({
  seo: seoSchema,
  /** Índice das soluções (/solucoes). */
  indice: z.object({
    /** Nome da página na trilha ("Soluções"). */
    trilha: texto,
    titulo: texto,
    apoio: texto,
    acaoPrincipal: texto,
    acaoServicos: texto,
    mapaRotulo: texto,
    solucoesRotulo: texto,
    servicosRotulo: texto,
    indiceRotulo: texto,
    verSolucao: texto,
    cartao: z.object({ titulo: texto, apoio: texto, acao: texto }),
  }),
  /** Página de uma solução (/solucoes/[slug]). */
  solucao: z.object({
    doresRotulo: texto,
    chamada: texto,
    verCompleta: texto,
    servicosTitulo: texto,
    servicosApoio: texto,
    gargalosTitulo: texto,
    gargalosApoio: texto,
    outrasTitulo: texto,
    acaoPrincipal: texto,
    acaoServicos: texto,
    servicosRotulo: texto,
  }),
  /** Bloco expansível de um serviço, dentro da página da solução (/solucoes/[slug]#<serviço>). */
  servico: z.object({
    ferramentasTitulo: texto,
    ferramentasApoio: texto,
    escopoTitulo: texto,
    descricaoPendente: texto,
    gargalosTitulo: texto,
    acaoPrincipal: texto,
  }),
})

export type Solucao = z.infer<typeof solucaoSchema>
export type Servico = z.infer<typeof servicoSchema>
export type Gargalo = z.infer<typeof gargaloSchema>
export type Entregavel = Gargalo['entregaveis'][number]
export type IconeEntregavel = z.infer<typeof iconeEntregavelSchema>
export type IconeSolucao = z.infer<typeof iconeSolucaoSchema>
export type Catalogo = z.infer<typeof catalogoSchema>
