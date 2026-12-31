import { catalogoSchema, gargaloSchema, servicoSchema, solucaoSchema } from './catalogo'
import { contatoSchema } from './contato'
import { homeSchema } from './home'
import { materiaisPaginaSchema, materialSchema } from './materiais'
import { politicaPrivacidadeSchema } from './politica-de-privacidade'
import { caseSchema, clienteSchema, depoimentoSchema, portfolioSchema } from './portfolio'
import { processoSeletivoSchema } from './processo-seletivo'
import { membroSchema, quemSomosSchema } from './quem-somos'
import { siteSchema } from './site'

/**
 * Onde cada tipo mora. Usado pela leitura (lib/content) e pelo seed (scripts/seed.ts).
 * - `lista`: o arquivo é um array; cada item vira um documento na coleção.
 * - `pagina`: o arquivo é um objeto; vira um documento na coleção, identificado pelo slug.
 */
export const TIPOS = {
  site: { arquivo: 'site.json', colecao: 'site', formato: 'pagina', slug: 'site', schema: siteSchema },
  home: { arquivo: 'home.json', colecao: 'paginas', formato: 'pagina', slug: 'home', schema: homeSchema },
  catalogo: {
    arquivo: 'catalogo.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'catalogo',
    schema: catalogoSchema,
  },
  quemSomos: {
    arquivo: 'quem-somos.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'quem-somos',
    schema: quemSomosSchema,
  },
  portfolio: {
    arquivo: 'portfolio.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'portfolio',
    schema: portfolioSchema,
  },
  contato: { arquivo: 'contato.json', colecao: 'paginas', formato: 'pagina', slug: 'contato', schema: contatoSchema },
  processoSeletivo: {
    arquivo: 'processo-seletivo.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'processo-seletivo',
    schema: processoSeletivoSchema,
  },
  politicaPrivacidade: {
    arquivo: 'politica-de-privacidade.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'politica-de-privacidade',
    schema: politicaPrivacidadeSchema,
  },
  materiaisPagina: {
    arquivo: 'materiais-pagina.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'materiais',
    schema: materiaisPaginaSchema,
  },
  solucoes: { arquivo: 'solucoes.json', colecao: 'solucoes', formato: 'lista', schema: solucaoSchema },
  servicos: { arquivo: 'servicos.json', colecao: 'servicos', formato: 'lista', schema: servicoSchema },
  gargalos: { arquivo: 'gargalos.json', colecao: 'gargalos', formato: 'lista', schema: gargaloSchema },
  cases: { arquivo: 'cases.json', colecao: 'cases', formato: 'lista', schema: caseSchema },
  depoimentos: { arquivo: 'depoimentos.json', colecao: 'depoimentos', formato: 'lista', schema: depoimentoSchema },
  clientes: { arquivo: 'clientes.json', colecao: 'clientes', formato: 'lista', schema: clienteSchema },
  materiais: { arquivo: 'materiais.json', colecao: 'materiais', formato: 'lista', schema: materialSchema },
  membros: { arquivo: 'membros.json', colecao: 'membros', formato: 'lista', schema: membroSchema },
} as const

export type TipoDeConteudo = keyof typeof TIPOS
