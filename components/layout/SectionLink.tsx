import Link from 'next/link'
import type { ReactNode } from 'react'
import { rotaSecao, type SecaoDaHome } from '@/lib/rotas'

interface SectionLinkProps {
  readonly section: SecaoDaHome
  readonly className?: string
  readonly children: ReactNode
  readonly onNavigate?: () => void
}

/**
 * Âncora para seções da Home que funciona de qualquer rota.
 * Na própria Home o next/link só rola até a seção; nas outras páginas navega e depois rola.
 */
export function SectionLink({ section, className, children, onNavigate }: SectionLinkProps) {
  return (
    <Link href={rotaSecao(section)} className={className} onClick={onNavigate}>
      {children}
    </Link>
  )
}
