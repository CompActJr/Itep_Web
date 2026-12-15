import type { AnyBulkWriteOperation, Document, MongoClient } from 'mongodb'
import { getDb, getMongoClient } from '../lib/mongodb'
import { lerEValidarConteudo } from './conteudo'

/**
 * `npm run seed`: copia o conteúdo de content/ para o MongoDB.
 *
 * 1. Valida todos os JSON com os schemas zod e confere as referências entre eles (nada vai para o banco
 *    se um arquivo estiver errado).
 * 2. Cria um índice único de `slug` em cada coleção (e de `ordem` nas listas, para a leitura ordenada).
 * 3. Grava cada documento com upsert pelo slug: roda quantas vezes quiser sem duplicar nada.
 *
 * Lê MONGODB_URI e MONGODB_DB do .env.local (veja .env.example). Documentos que existem no banco mas
 * não estão mais nos JSON não são apagados: o script só avisa.
 */
let cliente: MongoClient | undefined

async function main() {
  const conteudo = lerEValidarConteudo()
  cliente = await getMongoClient()
  const db = await getDb()
  console.log(`Banco "${db.databaseName}": ${conteudo.length} arquivos validados.`)

  const porColecao = new Map<string, { documentos: Record<string, unknown>[]; lista: boolean }>()
  for (const tipo of conteudo) {
    const atual = porColecao.get(tipo.colecao) ?? { documentos: [], lista: false }
    atual.documentos.push(...tipo.documentos)
    atual.lista ||= tipo.colecao !== 'paginas' && tipo.colecao !== 'site'
    porColecao.set(tipo.colecao, atual)
  }

  for (const [nome, { documentos, lista }] of porColecao) {
    const colecao = db.collection(nome)
    await colecao.createIndex({ slug: 1 }, { unique: true, name: 'slug_unico' })
    if (lista) await colecao.createIndex({ ordem: 1 }, { name: 'ordem' })

    if (documentos.length > 0) {
      const operacoes: AnyBulkWriteOperation<Document>[] = documentos.map((documento) => ({
        replaceOne: { filter: { slug: documento.slug }, replacement: documento, upsert: true },
      }))
      const resultado = await colecao.bulkWrite(operacoes, { ordered: true })
      console.log(
        `  ${nome}: ${documentos.length} documentos (${resultado.upsertedCount} novos, ${resultado.modifiedCount} atualizados)`,
      )
    } else {
      console.log(`  ${nome}: arquivo vazio, só o índice foi criado`)
    }

    const slugs = documentos.map((documento) => documento.slug)
    const sobrando = await colecao.countDocuments({ slug: { $nin: slugs } })
    if (sobrando > 0) {
      console.warn(`  Aviso: ${sobrando} documento(s) em "${nome}" não estão mais nos JSON e não foram apagados.`)
    }
  }
}

main()
  .then(() => console.log('Seed concluído.'))
  .catch((erro: unknown) => {
    console.error(erro instanceof Error ? erro.message : erro)
    process.exitCode = 1
  })
  .finally(() => cliente?.close())
