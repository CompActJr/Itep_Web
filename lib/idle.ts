'use client'

import { useEffect, useState } from 'react'

type IdleHandle = number

const hasIdle = typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function'

/** Próximo intervalo livre da thread principal (com prazo máximo, para nunca ficar esperando para sempre). */
export const requestIdle = (callback: () => void, timeout = 400): IdleHandle =>
  hasIdle ? window.requestIdleCallback(callback, { timeout }) : window.setTimeout(callback, 16)

export const cancelIdle = (handle: IdleHandle) =>
  hasIdle ? window.cancelIdleCallback(handle) : window.clearTimeout(handle)

/** `true` a partir do primeiro intervalo livre depois da montagem: para conteúdo que não está na primeira tela. */
export function useIdleReady(): boolean {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const handle = requestIdle(() => setReady(true))
    return () => cancelIdle(handle)
  }, [])
  return ready
}
