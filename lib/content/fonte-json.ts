import cases from '@/content/cases.json'
import catalogo from '@/content/catalogo.json'
import clientes from '@/content/clientes.json'
import contato from '@/content/contato.json'
import depoimentos from '@/content/depoimentos.json'
import gargalos from '@/content/gargalos.json'
import home from '@/content/home.json'
import materiaisPagina from '@/content/materiais-pagina.json'
import materiais from '@/content/materiais.json'
import membros from '@/content/membros.json'
import politicaPrivacidade from '@/content/politica-de-privacidade.json'
import portfolio from '@/content/portfolio.json'
import processoSeletivo from '@/content/processo-seletivo.json'
import quemSomos from '@/content/quem-somos.json'
import servicos from '@/content/servicos.json'
import site from '@/content/site.json'
import solucoes from '@/content/solucoes.json'
import type { TipoDeConteudo } from './schemas'

/**
 * Fonte "json" (Fase 1): os arquivos de content/ entram no build como módulos.
 * O conteúdo ainda passa pelo schema zod em lib/content/index.ts, igual ao que vem do banco.
 */
const ARQUIVOS: Readonly<Record<TipoDeConteudo, unknown>> = {
  site,
  home,
  catalogo,
  quemSomos,
  portfolio,
  contato,
  processoSeletivo,
  politicaPrivacidade,
  materiaisPagina,
  solucoes,
  servicos,
  gargalos,
  cases,
  depoimentos,
  clientes,
  materiais,
  membros,
}

export function lerDoJson(tipo: TipoDeConteudo): unknown {
  return ARQUIVOS[tipo]
}
