/**
 * Schemas de todo o conteúdo do site, um arquivo por área (quem mexe numa página mexe só no arquivo dela).
 *
 * Importe sempre daqui (`@/lib/content/schemas`), não dos arquivos da pasta.
 *
 * Os mesmos schemas validam os arquivos de content/ (Fase 1) e os documentos do MongoDB (Fase 2).
 * Regras para servir aos dois:
 * - todo documento e todo item de lista tem um `slug` único (é a chave do upsert no seed);
 * - itens de lista têm `ordem`, porque o banco não garante a ordem dos documentos;
 * - imagens guardam só o caminho (em public/) ou a URL, nunca o arquivo;
 * - referências entre tipos usam o slug do outro documento (ex.: `servico.solucao`).
 *
 * Textos com **asteriscos** marcam negrito (ver components/ui/RichText.tsx).
 * Textos com {chave} recebem valores na hora de exibir (ver lib/text.ts).
 */

export * from './catalogo'
export * from './comum'
export * from './contato'
export * from './home'
export * from './materiais'
export * from './politica-de-privacidade'
export * from './portfolio'
export * from './processo-seletivo'
export * from './quem-somos'
export * from './site'
export * from './tipos'
