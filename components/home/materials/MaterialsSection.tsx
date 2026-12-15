'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { ItepMark } from '@/components/brand/ItepMark'
import { cn } from '@/lib/cn'
import type { Home, Material } from '@/lib/content/schemas'
import { LeadCaptureForm } from './LeadCaptureForm'

interface MaterialsSectionProps {
  readonly textos: Home['materiais']
  readonly materiais: readonly Material[]
}

/**
 * Materiais gratuitos (micro-conversão).
 * Cada material mostra só o título e o botão; o formulário abre na própria linha.
 */
export function MaterialsSection({ textos, materiais }: MaterialsSectionProps) {
  const [openId, setOpenId] = useState<string | null>(null)
  const slugs = materiais.map((material) => material.slug)

  return (
    <section id="materiais" aria-labelledby="materiais-titulo" className="bg-white py-[clamp(56px,7vw,104px)]">
      <div className="container-site grid gap-8 lg:grid-cols-12 lg:gap-12">
        <header className="flex flex-col gap-3 lg:col-span-4">
          <h2 id="materiais-titulo" className="display-2 title-bar m-0">
            {textos.titulo}
          </h2>
          <p className="m-0 text-lg text-ink-600">{textos.apoio}</p>
        </header>

        <ul className="m-0 flex flex-col gap-3 p-0 lg:col-span-8">
          {materiais.map((material) => (
            <MaterialRow
              key={material.slug}
              material={material}
              slugs={slugs}
              textos={textos}
              open={openId === material.slug}
              onToggle={() => setOpenId((current) => (current === material.slug ? null : material.slug))}
            />
          ))}
        </ul>
      </div>
    </section>
  )
}

interface MaterialRowProps {
  readonly material: Material
  readonly slugs: readonly string[]
  readonly textos: Home['materiais']
  readonly open: boolean
  readonly onToggle: () => void
}

function MaterialRow({ material, slugs, textos, open, onToggle }: MaterialRowProps) {
  const panelId = `material-${material.slug}`

  return (
    <li className={cn('rounded-3xl ring-1 transition-colors', open ? 'bg-sky-50 ring-sky-200' : 'bg-white ring-line')}>
      {/* Celular: miniatura e título lado a lado, botão na linha de baixo */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 p-4 sm:flex-nowrap">
        <MaterialThumb kind={material.tipo} />
        <h3 className="m-0 min-w-0 flex-1 basis-[calc(100%-6.5rem)] text-[17px] leading-snug font-semibold sm:basis-auto">
          {material.titulo}
        </h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className={cn(
            'inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-colors sm:w-auto',
            open ? 'bg-white text-petrol-900 ring-1 ring-line' : 'bg-petrol-900 text-white hover:bg-petrol-800',
          )}
        >
          {open ? textos.fechar : textos.receber}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="px-4 pb-4"
          >
            <LeadCaptureForm material={material} slugsDosMateriais={slugs} textos={textos.formulario} />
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
