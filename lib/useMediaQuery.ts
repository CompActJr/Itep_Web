'use client'

import { useSyncExternalStore } from 'react'

/** Celular (em pé ou deitado): o Hero encurta e os indicadores saem do palco fixo para o fluxo da página. */
export const COMPACT_QUERY = '(max-width: 767px), (max-height: 520px)'

/** Telas de toque: a rolagem já é contínua, então a animação segue o dedo sem mola de suavização. */
export const COARSE_POINTER_QUERY = '(pointer: coarse)'

/** Acompanha uma media query sem piscar no primeiro render (lê o valor de forma síncrona). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}
