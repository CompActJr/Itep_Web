/** Troca {chave} pelos valores: preencher('Ver os {n} serviços', { n: 4 }) -> 'Ver os 4 serviços'. */
export function preencher(texto: string, valores: Readonly<Record<string, string | number>>): string {
  return texto.replace(/\{(\w+)\}/g, (marca, chave: string) => (chave in valores ? String(valores[chave]) : marca))
}

/** Anos completos desde a data (AAAA-MM-DD), no fuso de Brasília. */
export function anosDesde(dataIso: string, agora: Date = new Date()): number {
  const inicio = new Date(`${dataIso}T00:00:00-03:00`)
  const anos = agora.getFullYear() - inicio.getFullYear()
  const antesDoAniversario =
    agora.getMonth() < inicio.getMonth() ||
    (agora.getMonth() === inicio.getMonth() && agora.getDate() < inicio.getDate())
  return antesDoAniversario ? anos - 1 : anos
}

/** Link do WhatsApp com mensagem pronta. */
export function linkWhatsapp(numero: string, mensagem: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
}
