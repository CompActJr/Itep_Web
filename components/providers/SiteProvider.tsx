'use client'

import { MotionConfig } from 'framer-motion'
import { createContext, type ReactNode, useContext, useMemo, useState } from 'react'
import type { Site } from '@/lib/content/schemas'

/**
 * Dados globais do site (content/site.json) para os componentes de cliente.
 * O layout lê o conteúdo no servidor e entrega aqui uma vez; componentes de servidor chamam getSite() direto.
 */
const SiteContext = createContext<Site | null>(null)

interface GargaloContextValue {
  /** Slug do gargalo escolhido (content/gargalos.json). */
  readonly selected: string
  readonly select: (slug: string) => void
}

/**
 * O gargalo escolhido vale para o site todo: a seção interativa da Home, a página de uma solução e o
 * formulário de diagnóstico compartilham a mesma escolha (o layout não desmonta entre as páginas).
 */
const GargaloContext = createContext<GargaloContextValue | null>(null)

type SiteProviderProps = {
  readonly site: Site
  /** Gargalo marcado antes de qualquer escolha (o primeiro da lista). */
  readonly gargaloInicial: string
  readonly children: ReactNode
}

export function SiteProvider({ site, gargaloInicial, children }: SiteProviderProps) {
  const [selected, setSelected] = useState(gargaloInicial)
  const gargalo = useMemo<GargaloContextValue>(() => ({ selected, select: setSelected }), [selected])

  return (
    <SiteContext.Provider value={site}>
      <GargaloContext.Provider value={gargalo}>
        {/* Animações respeitam "reduzir movimento" do sistema em todo o site */}
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </GargaloContext.Provider>
    </SiteContext.Provider>
  )
}

export function useSite(): Site {
  const site = useContext(SiteContext)
  if (!site) throw new Error('useSite precisa estar dentro de <SiteProvider>')
  return site
}

export function useGargalo(): GargaloContextValue {
  const context = useContext(GargaloContext)
  if (!context) throw new Error('useGargalo precisa estar dentro de <SiteProvider>')
  return context
}
