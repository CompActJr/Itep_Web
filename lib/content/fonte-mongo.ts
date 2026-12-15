import { getDb } from '@/lib/mongodb'
import { TIPOS, type TipoDeConteudo } from './schemas'

/**
 * Fonte "mongo" (Fase 2): uma coleção por tipo, como o seed grava (scripts/seed.ts).
 * - Listas: todos os documentos da coleção, na ordem do campo `ordem`.
 * - Páginas: o documento da coleção com o slug da página.
 * O `_id` do Mongo fica de fora; o resultado passa pelo mesmo schema zod da fonte JSON.
 */
export async function lerDoMongo(tipo: TipoDeConteudo): Promise<unknown> {
  const definicao = TIPOS[tipo]
  const db = await getDb()
  const colecao = db.collection(definicao.colecao)

  if (definicao.formato === 'lista') {
    return colecao
      .find({}, { projection: { _id: 0 } })
      .sort({ ordem: 1 })
      .toArray()
  }

  const documento = await colecao.findOne({ slug: definicao.slug }, { projection: { _id: 0 } })
  if (!documento) {
    throw new Error(
      `Documento "${definicao.slug}" não encontrado na coleção "${definicao.colecao}". Rode "npm run seed" (veja o README).`,
    )
  }
  return documento
}
