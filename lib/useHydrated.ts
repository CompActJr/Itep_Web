'use client'

import { useSyncExternalStore } from 'react'

const semAssinatura = () => () => {}

/**
 * `false` no HTML do servidor e na hidratação, `true` logo depois.
 * Para decisões que dependem do navegador (media queries, suporte a APIs): o primeiro render do cliente
 * fica igual ao do servidor e a troca acontece em seguida, sem erro de hidratação.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    semAssinatura,
    () => true,
    () => false,
  )
}
