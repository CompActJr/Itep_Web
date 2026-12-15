'use client'

import type { ReactNode } from 'react'
import { SectionLink } from '@/components/layout/SectionLink'
import { useGargalo } from '@/components/providers/SiteProvider'

interface DiagnosticLinkProps {
  /** Gargalo que chega marcado no formulário de diagnóstico. */
  readonly gargalo: string | undefined
  readonly className?: string
  readonly children: ReactNode
}

/** Leva ao formulário de diagnóstico da Home com o gargalo já escolhido. */
export function DiagnosticLink({ gargalo, className, children }: DiagnosticLinkProps) {
  const { select } = useGargalo()
  return (
    <SectionLink section="diagnostico" onNavigate={() => gargalo && select(gargalo)} className={className}>
      {children}
    </SectionLink>
  )
}
