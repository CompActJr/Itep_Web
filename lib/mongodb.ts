import { type Db, MongoClient } from 'mongodb'

/**
 * Cliente do MongoDB reaproveitado entre requisições.
 *
 * - Só conecta quando alguém pede o banco: com CONTENT_SOURCE=json o site nunca abre conexão.
 * - Em desenvolvimento o cliente fica numa variável global, porque o hot reload do Next recarrega
 *   este módulo a cada edição e, sem isso, cada recarga abriria uma conexão nova.
 * - Lê MONGODB_URI e MONGODB_DB do ambiente (.env.local em desenvolvimento; variáveis do provedor em
 *   produção). Nenhuma credencial fica em arquivo versionado.
 * - Roda só no Node: o driver oficial não funciona no Edge.
 */

const globalComMongo = globalThis as typeof globalThis & {
  _clienteMongo?: Promise<MongoClient>
}

let clienteEmProducao: Promise<MongoClient> | undefined

function lerVariavel(nome: 'MONGODB_URI' | 'MONGODB_DB'): string {
  const valor = process.env[nome]
  if (!valor) {
    throw new Error(`${nome} não está definida. Copie .env.example para .env.local e preencha (veja o README).`)
  }
  return valor
}

function conectar(): Promise<MongoClient> {
  return new MongoClient(lerVariavel('MONGODB_URI'), { appName: 'website-itep' }).connect()
}

export function getMongoClient(): Promise<MongoClient> {
  if (process.env.NODE_ENV === 'development') {
    globalComMongo._clienteMongo ??= conectar().catch((erro: unknown) => {
      // Falhou: esquece a promessa para a próxima chamada tentar de novo
      globalComMongo._clienteMongo = undefined
      throw erro
    })
    return globalComMongo._clienteMongo
  }
  clienteEmProducao ??= conectar().catch((erro: unknown) => {
    clienteEmProducao = undefined
    throw erro
  })
  return clienteEmProducao
}

export async function getDb(): Promise<Db> {
  const cliente = await getMongoClient()
  return cliente.db(lerVariavel('MONGODB_DB'))
}
