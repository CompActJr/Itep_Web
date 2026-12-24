import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { conferirReferencias } from '../lib/content/referencias'
import {
  caseSchema,
  clienteSchema,
  gargaloSchema,
  homeSchema,
  materialSchema,
  membroSchema,
  portfolioSchema,
  quemSomosSchema,
  servicoSchema,
  solucaoSchema,
  TIPOS,
  type TipoDeConteudo,
} from '../lib/content/schemas'

/** Um tipo de conteúdo já validado, pronto para virar documentos no MongoDB. */
export interface ConteudoValidado {
  readonly tipo: TipoDeConteudo
  readonly arquivo: string
  readonly colecao: string
  readonly documentos: readonly Record<string, unknown>[]
}

const PASTA = join(process.cwd(), 'content')

function lerArquivo(arquivo: string): unknown {
  return JSON.parse(readFileSync(join(PASTA, arquivo), 'utf8')) as unknown
}

/**
 * Lê todos os arquivos de content/, valida cada um com o schema zod do tipo e confere as referências
 * entre eles (slugs repetidos, serviços apontando para soluções que não existem etc.).
 * Para no primeiro problema, com a mensagem do arquivo e do campo.
 */
export function lerEValidarConteudo(): readonly ConteudoValidado[] {
  const erros: string[] = []
  const validados: ConteudoValidado[] = []

  for (const [tipo, definicao] of Object.entries(TIPOS) as [TipoDeConteudo, (typeof TIPOS)[TipoDeConteudo]][]) {
    const schema: z.ZodType = definicao.formato === 'lista' ? z.array(definicao.schema) : definicao.schema
    const resultado = schema.safeParse(lerArquivo(definicao.arquivo))
    if (!resultado.success) {
      erros.push(`content/${definicao.arquivo}:\n${z.prettifyError(resultado.error)}`)
      continue
    }
    const dados = resultado.data as Record<string, unknown> | Record<string, unknown>[]
    validados.push({
      tipo,
      arquivo: definicao.arquivo,
      colecao: definicao.colecao,
      documentos: Array.isArray(dados) ? dados : [dados],
    })
  }

  if (erros.length > 0) throw new Error(`Conteúdo inválido:\n\n${erros.join('\n\n')}`)

  const problemas = conferirReferencias({
    solucoes: z.array(solucaoSchema).parse(lerArquivo(TIPOS.solucoes.arquivo)),
    servicos: z.array(servicoSchema).parse(lerArquivo(TIPOS.servicos.arquivo)),
    gargalos: z.array(gargaloSchema).parse(lerArquivo(TIPOS.gargalos.arquivo)),
    cases: z.array(caseSchema).parse(lerArquivo(TIPOS.cases.arquivo)),
    clientes: z.array(clienteSchema).parse(lerArquivo(TIPOS.clientes.arquivo)),
    materiais: z.array(materialSchema).parse(lerArquivo(TIPOS.materiais.arquivo)),
    membros: z.array(membroSchema).parse(lerArquivo(TIPOS.membros.arquivo)),
    portfolio: portfolioSchema.parse(lerArquivo(TIPOS.portfolio.arquivo)),
    home: homeSchema.parse(lerArquivo(TIPOS.home.arquivo)),
    quemSomos: quemSomosSchema.parse(lerArquivo(TIPOS.quemSomos.arquivo)),
  })
  if (problemas.length > 0) throw new Error(`Referências quebradas no conteúdo:\n- ${problemas.join('\n- ')}`)

  return validados
}
