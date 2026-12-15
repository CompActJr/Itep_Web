import { lerEValidarConteudo } from './conteudo'

/** `npm run content:check`: valida content/*.json sem tocar no banco. Roda também no CI. */
try {
  const conteudo = lerEValidarConteudo()
  const total = conteudo.reduce((soma, tipo) => soma + tipo.documentos.length, 0)
  console.log(`Conteúdo válido: ${conteudo.length} arquivos, ${total} documentos.`)
} catch (erro) {
  console.error(erro instanceof Error ? erro.message : erro)
  process.exit(1)
}
