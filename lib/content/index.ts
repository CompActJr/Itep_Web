import 'server-only'
import { cache } from 'react'
import { z } from 'zod'
import { lerDoJson } from './fonte-json'
import { lerDoMongo } from './fonte-mongo'
import {
  caseSchema,
  type Case,
  type Catalogo,
  catalogoSchema,
  type Cliente,
  clienteSchema,
  type Contato,
  contatoSchema,
  type Depoimento,
  depoimentoSchema,
  type Gargalo,
  gargaloSchema,
  type Home,
  homeSchema,
  type MateriaisPagina,
  materiaisPaginaSchema,
  type Material,
  materialSchema,
  type Membro,
  membroSchema,
  type PoliticaPrivacidade,
  politicaPrivacidadeSchema,
  type Portfolio,
  portfolioSchema,
  type ProcessoSeletivo,
  processoSeletivoSchema,
  type QuemSomos,
  quemSomosSchema,
  type Servico,
  servicoSchema,
  type Site,
  siteSchema,
  type Solucao,
  solucaoSchema,
  TIPOS,
  type TipoDeConteudo,
} from './schemas'

/**
 * Única porta de entrada do conteúdo. As páginas chamam estas funções e nunca leem JSON ou banco direto.
 *
 * A fonte vem de CONTENT_SOURCE:
 * - "json" (padrão, Fase 1): arquivos de content/;
 * - "mongo" (Fase 2): coleções do MongoDB (lib/mongodb.ts), uma por tipo.
 *
 * Nas duas fontes o resultado passa pelo schema zod de lib/content/schemas/. Conteúdo inválido para o
 * build com uma mensagem dizendo o arquivo (ou a coleção) e o campo.
 *
 * Qualquer página que use estas funções roda no Node (export const runtime = 'nodejs'), nunca no Edge.
 */

export type FonteDeConteudo = 'json' | 'mongo'

export function fonteDeConteudo(): FonteDeConteudo {
  const valor = process.env.CONTENT_SOURCE ?? 'json'
  if (valor !== 'json' && valor !== 'mongo') {
    throw new Error(`CONTENT_SOURCE inválida: "${valor}". Use "json" ou "mongo".`)
  }
  return valor
}

function origem(tipo: TipoDeConteudo): string {
  const definicao = TIPOS[tipo]
  return fonteDeConteudo() === 'mongo' ? `MongoDB, coleção "${definicao.colecao}"` : `content/${definicao.arquivo}`
}

async function ler<S extends z.ZodType>(tipo: TipoDeConteudo, schema: S): Promise<z.infer<S>> {
  const dados = fonteDeConteudo() === 'mongo' ? await lerDoMongo(tipo) : lerDoJson(tipo)
  const resultado = schema.safeParse(dados)
  if (!resultado.success) {
    throw new Error(`Conteúdo inválido em ${origem(tipo)}:\n${z.prettifyError(resultado.error)}`)
  }
  return resultado.data
}

async function lerLista<T extends { readonly ordem: number }>(
  tipo: TipoDeConteudo,
  schema: z.ZodType<T>,
): Promise<readonly T[]> {
  const lista = await ler(tipo, z.array(schema))
  return [...lista].sort((a, b) => a.ordem - b.ordem)
}

// ---------------------------------------------------------------- páginas e dados globais

export const getSite = cache((): Promise<Site> => ler('site', siteSchema))
export const getHome = cache((): Promise<Home> => ler('home', homeSchema))
export const getCatalogo = cache((): Promise<Catalogo> => ler('catalogo', catalogoSchema))
export const getQuemSomos = cache((): Promise<QuemSomos> => ler('quemSomos', quemSomosSchema))
export const getPortfolio = cache((): Promise<Portfolio> => ler('portfolio', portfolioSchema))
export const getContato = cache((): Promise<Contato> => ler('contato', contatoSchema))
export const getProcessoSeletivo = cache((): Promise<ProcessoSeletivo> =>
  ler('processoSeletivo', processoSeletivoSchema),
)
export const getPoliticaPrivacidade = cache((): Promise<PoliticaPrivacidade> =>
  ler('politicaPrivacidade', politicaPrivacidadeSchema),
)

export const getMateriaisPagina = cache((): Promise<MateriaisPagina> => ler('materiaisPagina', materiaisPaginaSchema))

// ---------------------------------------------------------------- listas

export const getSolucoes = cache(() => lerLista<Solucao>('solucoes', solucaoSchema))
export const getServicos = cache(() => lerLista<Servico>('servicos', servicoSchema))
export const getGargalos = cache(() => lerLista<Gargalo>('gargalos', gargaloSchema))
export const getCases = cache(() => lerLista<Case>('cases', caseSchema))
export const getDepoimentos = cache(() => lerLista<Depoimento>('depoimentos', depoimentoSchema))
export const getClientes = cache(() => lerLista<Cliente>('clientes', clienteSchema))
export const getMateriais = cache(() => lerLista<Material>('materiais', materialSchema))
export const getMembros = cache(() => lerLista<Membro>('membros', membroSchema))

// ---------------------------------------------------------------- buscas por slug e relações

export const getSolucaoBySlug = cache(
  async (slug: string): Promise<Solucao | null> => (await getSolucoes()).find((item) => item.slug === slug) ?? null,
)

export const getServicoBySlug = cache(
  async (slug: string): Promise<Servico | null> => (await getServicos()).find((item) => item.slug === slug) ?? null,
)

/** Serviços de uma solução, na ordem do catálogo. */
export const getServicosDaSolucao = cache(async (slugDaSolucao: string): Promise<readonly Servico[]> =>
  (await getServicos()).filter((item) => item.solucao === slugDaSolucao),
)

/** Gargalos que uma solução resolve (linha de gargalos da página da solução). */
export const getGargalosDaSolucao = cache(async (slugDaSolucao: string): Promise<readonly Gargalo[]> =>
  (await getGargalos()).filter((item) => item.solucao === slugDaSolucao),
)

/** Gargalos em que um serviço aparece (linha "Ajuda a resolver" do bloco do serviço). */
export const getGargalosDoServico = cache(async (slugDoServico: string): Promise<readonly Gargalo[]> =>
  (await getGargalos()).filter((item) => item.servicos.includes(slugDoServico)),
)

/** Membros de um tópico (diretoria) do Quem Somos, na ordem do catálogo. */
export const getMembrosDaDiretoria = cache(async (slugDaDiretoria: string): Promise<readonly Membro[]> =>
  (await getMembros()).filter((item) => item.diretoria === slugDaDiretoria),
)
