import 'server-only'

/**
 * Limite de envios por IP, para um robô não lotar a caixa da equipe nem gastar a cota do serviço de e-mail.
 *
 * Fica só na memória do servidor: some quando ele reinicia e cada instância conta a sua. Segura abuso simples;
 * se não bastar, o próximo passo é um limite na hospedagem ou um captcha.
 */

const JANELA_MS = 10 * 60_000
// Folgado de propósito: em CGNAT ou Wi-Fi compartilhado, várias pessoas saem pelo mesmo IP
const MAXIMO_POR_JANELA = 20

const envios = new Map<string, readonly number[]>()

/** Registra uma tentativa e diz se ela cabe no limite. */
export function dentroDoLimite(ip: string, agora: number = Date.now()): boolean {
  // Descarta o que já saiu da janela, para o IP não ficar guardado além do necessário
  for (const [chave, horarios] of envios) {
    const recentes = horarios.filter((horario) => agora - horario < JANELA_MS)
    if (recentes.length > 0) envios.set(chave, recentes)
    else envios.delete(chave)
  }

  const anteriores = envios.get(ip) ?? []
  if (anteriores.length >= MAXIMO_POR_JANELA) return false
  envios.set(ip, [...anteriores, agora])
  return true
}

/** IP de quem fez a requisição. Confia no proxy da hospedagem, que precisa sobrescrever o `x-forwarded-for`. */
export function ipDaRequisicao(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'desconhecido'
}
