'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { ItepMark } from '@/components/brand/ItepMark'
import { cn } from '@/lib/cn'
import type { Home, Material } from '@/lib/content/schemas'
import { LeadCaptureForm } from './LeadCaptureForm'

interface MaterialListProps {
  readonly textos: Home['materiais']
  readonly materiais: readonly Material[]
  /** Aviso do formulário desligado; `null` quando o envio estiver conectado. */
  readonly aviso: string | null
  /** Conteúdo extra abaixo do título de cada material, por slug (a página /materiais usa). */
  readonly detalhes?: Readonly<Record<string, ReactNode>>
  readonly className?: string
}

/**
 * Lista dos materiais gratuitos, usada pela Home e por /materiais.
 * Cada material mostra o título e o botão. Com `linkDownload`, o botão abre a página de download em outra aba;
 * sem ele, o formulário abre na própria linha.
 */
export function MaterialList({ textos, materiais, aviso, detalhes, className }: MaterialListProps) {
  const [openId, setOpenId] = useState<string | null>(null)
  const slugs = materiais.map((material) => material.slug)

  return (
    <ul className={cn('m-0 flex list-none flex-col gap-3 p-0', className)}>
      {materiais.map((material) => (
        <MaterialRow
          key={material.slug}
          material={material}
          slugs={slugs}
          textos={textos}
          aviso={aviso}
          detalhe={detalhes?.[material.slug]}
          open={openId === material.slug}
          onToggle={() => setOpenId((current) => (current === material.slug ? null : material.slug))}
        />
      ))}
    </ul>
  )
}

interface MaterialRowProps {
  readonly material: Material
  readonly slugs: readonly string[]
  readonly textos: Home['materiais']
  readonly aviso: string | null
  readonly detalhe: ReactNode
  readonly open: boolean
  readonly onToggle: () => void
}

function MaterialRow({ material, slugs, textos, aviso, detalhe, open, onToggle }: MaterialRowProps) {
  const panelId = `material-${material.slug}`
  const botao =
    'inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-colors sm:w-auto'
  const botaoEscuro = 'bg-petrol-900 text-white hover:bg-petrol-800'

  return (
    <li className={cn('rounded-3xl ring-1 transition-colors', open ? 'bg-sky-50 ring-sky-200' : 'bg-white ring-line')}>
      {/* Celular: miniatura e título lado a lado, botão na linha de baixo */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 p-4 sm:flex-nowrap">
        <MaterialThumb kind={material.tipo} />
        <div className="flex min-w-0 flex-1 basis-[calc(100%-6.5rem)] flex-col items-start gap-1.5 sm:basis-auto">
          <h3 className="m-0 text-[17px] leading-snug font-semibold">{material.titulo}</h3>
          {detalhe}
        </div>
        {material.linkDownload ? (
          <a href={material.linkDownload} target="_blank" rel="noreferrer" className={cn(botao, botaoEscuro)}>
            {textos.receber}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={onToggle}
            className={cn(botao, open ? 'bg-white text-petrol-900 ring-1 ring-line' : botaoEscuro)}
          >
            {open ? textos.fechar : textos.receber}
            <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {open && !material.linkDownload ? (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="px-4 pb-4"
          >
            <LeadCaptureForm material={material} slugsDosMateriais={slugs} textos={textos.formulario} aviso={aviso} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  )
}

function MaterialThumb({ kind }: { readonly kind: Material['tipo'] }) {
  if (kind === 'ebook') {
    return (
      <span
        aria-hidden="true"
        className="relative flex h-20 w-16 shrink-0 flex-col justify-between overflow-hidden rounded-lg bg-petrol-900 p-2 shadow-[4px_4px_0_#BFE5EF]"
      >
        <ItepMark tone="white" className="h-4 w-auto self-start" />
        <span className="flex flex-col gap-1">
          <span className="h-1 w-full rounded bg-azul-400" />
          <span className="h-1 w-2/3 rounded bg-white/40" />
        </span>
      </span>
    )
  }
  return (
    <span
      aria-hidden="true"
      className="grid h-20 w-16 shrink-0 grid-cols-3 grid-rows-5 gap-px overflow-hidden rounded-lg bg-line p-px"
    >
      {Array.from({ length: 15 }, (_, index) => (
        <span key={index} className={index < 3 ? 'bg-petrol-900' : index % 3 === 2 ? 'bg-sky-200' : 'bg-white'} />
      ))}
    </span>
  )
}
