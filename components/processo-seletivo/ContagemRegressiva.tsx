'use client'

import type { ProcessoSeletivo } from '@/lib/content/schemas'
import { preencher } from '@/lib/text'
import { useHydrated } from '@/lib/useHydrated'

interface ContagemRegressivaProps {
  /** Último dia de inscrição (AAAA-MM-DD). */
  readonly encerramento: string
  readonly textos: ProcessoSeletivo['inscricoes']['contagem']
}

/** Dias de calendário de hoje até a data, no fuso de Brasília (0 = é hoje). */
function diasAte(data: string): number {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())
  return Math.round((Date.parse(data) - Date.parse(hoje)) / 86_400_000)
}

/**
 * Contagem regressiva das inscrições. Calculada no navegador, para não ficar parada na data em que a
 * página foi gerada. Depois do último dia ela some.
 */
export function ContagemRegressiva({ encerramento, textos }: ContagemRegressivaProps) {
  const hydrated = useHydrated()
  if (!hydrated) return null

  const dias = diasAte(encerramento)
  if (dias < 0) return null

  return (
    <p className="m-0 rounded-[20px] bg-petrol-900 px-5 py-4 text-center text-[17px] font-bold text-white">
      {dias === 0 ? textos.hoje : dias === 1 ? textos.umDia : preencher(textos.dias, { n: dias })}
    </p>
  )
}
