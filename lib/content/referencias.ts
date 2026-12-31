import { IDS_DA_PAGINA_DE_SOLUCAO } from '../rotas'
import type { Case, Cliente, Gargalo, Home, Membro, Material, Portfolio, QuemSomos, Servico, Solucao } from './schemas'

export interface ConteudoParaConferir {
  readonly solucoes: readonly Solucao[]
  readonly servicos: readonly Servico[]
  readonly gargalos: readonly Gargalo[]
  readonly cases: readonly Case[]
  readonly clientes: readonly Cliente[]
  readonly materiais: readonly Material[]
  readonly membros: readonly Membro[]
  readonly portfolio: Portfolio
  readonly home: Home
  readonly quemSomos: QuemSomos
}

/**
 * Confere o que o zod não vê sozinho: slugs repetidos dentro de uma lista e referências para slugs que
 * não existem (ex.: um serviço apontando para uma solução com o nome errado). Devolve a lista de problemas.
 */
export function conferirReferencias(conteudo: ConteudoParaConferir): string[] {
  const problemas: string[] = []
  const conjunto = (itens: readonly { readonly slug: string }[]) => new Set(itens.map((item) => item.slug))

  const repetidos = (nome: string, itens: readonly { readonly slug: string }[]) => {
    const vistos = new Set<string>()
    for (const item of itens) {
      if (vistos.has(item.slug)) problemas.push(`${nome}: slug repetido "${item.slug}"`)
      vistos.add(item.slug)
    }
  }
  repetidos('solucoes.json', conteudo.solucoes)
  repetidos('servicos.json', conteudo.servicos)
  repetidos('gargalos.json', conteudo.gargalos)
  repetidos('cases.json', conteudo.cases)
  repetidos('clientes.json', conteudo.clientes)
  repetidos('materiais.json', conteudo.materiais)
  repetidos('membros.json', conteudo.membros)
  repetidos('quem-somos.json > diretorias.itens', conteudo.quemSomos.diretorias.itens)

  const solucoes = conjunto(conteudo.solucoes)
  const servicos = conjunto(conteudo.servicos)
  const clientes = conjunto(conteudo.clientes)
  const falta = (onde: string, tipo: string, slug: string) => problemas.push(`${onde}: ${tipo} "${slug}" não existe`)

  for (const servico of conteudo.servicos) {
    if (!solucoes.has(servico.solucao)) falta(`servicos.json > ${servico.slug}`, 'solução', servico.solucao)
  }
  for (const gargalo of conteudo.gargalos) {
    if (!solucoes.has(gargalo.solucao)) falta(`gargalos.json > ${gargalo.slug}`, 'solução', gargalo.solucao)
    for (const slug of gargalo.servicos)
      if (!servicos.has(slug)) falta(`gargalos.json > ${gargalo.slug}`, 'serviço', slug)
  }
  for (const caso of conteudo.cases) {
    for (const slug of caso.servicos) if (!servicos.has(slug)) falta(`cases.json > ${caso.slug}`, 'serviço', slug)
  }
  for (const cliente of conteudo.clientes) {
    if (cliente.servico && !servicos.has(cliente.servico))
      falta(`clientes.json > ${cliente.slug}`, 'serviço', cliente.servico)
  }
  for (const material of conteudo.materiais) {
    if (!servicos.has(material.servico)) falta(`materiais.json > ${material.slug}`, 'serviço', material.servico)
  }
  for (const slug of conteudo.portfolio.numeros.logos) {
    if (!clientes.has(slug)) falta('portfolio.json > numeros.logos', 'cliente', slug)
  }
  const metricas = new Set(conteudo.home.prova.metricas.map((metrica) => metrica.slug))
  for (const slug of conteudo.portfolio.numeros.metricas) {
    if (!metricas.has(slug)) falta('portfolio.json > numeros.metricas', 'métrica de home.json', slug)
  }
  // O slug do serviço vira o id do bloco dele na página da solução (/solucoes/<solução>#<serviço>)
  const idsFixos = new Set<string>(IDS_DA_PAGINA_DE_SOLUCAO)
  for (const servico of conteudo.servicos) {
    if (idsFixos.has(servico.slug)) {
      problemas.push(`servicos.json > ${servico.slug}: slug igual a um id fixo da página da solução, escolha outro`)
    }
  }
  for (const solucao of conteudo.solucoes) {
    if (!conteudo.servicos.some((servico) => servico.solucao === solucao.slug)) {
      problemas.push(`solucoes.json > ${solucao.slug}: nenhum serviço aponta para esta solução`)
    }
  }
  const diretorias = conjunto(conteudo.quemSomos.diretorias.itens)
  for (const membro of conteudo.membros) {
    if (membro.diretoria && !diretorias.has(membro.diretoria))
      falta(`membros.json > ${membro.slug}`, 'diretoria', membro.diretoria)
  }
  for (const diretoria of conteudo.quemSomos.diretorias.itens) {
    if (!conteudo.membros.some((membro) => membro.diretoria === diretoria.slug)) {
      problemas.push(`quem-somos.json > diretorias.${diretoria.slug}: nenhum membro aponta para esta diretoria`)
    }
  }
  return problemas
}
