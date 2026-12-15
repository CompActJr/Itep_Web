import { ArrowUpRight, CalendarCheck, Layers } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { InstagramGlyph, WhatsAppGlyph } from '@/components/brand/SocialIcons'
import type { IconeAtalho, Site } from '@/lib/content/schemas'
import { preencher } from '@/lib/text'

const ICONES: Record<IconeAtalho, ReactNode> = {
  calendario: <CalendarCheck className="size-6" aria-hidden="true" />,
  camadas: <Layers className="size-6" aria-hidden="true" />,
  whatsapp: <WhatsAppGlyph className="size-6" />,
  instagram: <InstagramGlyph className="size-6" />,
}

const CARD =
  'group flex w-full flex-col gap-4 rounded-[24px] bg-white p-6 ring-1 ring-sky-200 shadow-[0_18px_40px_-34px_rgb(12_63_81/0.6)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_28px_56px_-34px_rgb(12_63_81/0.7)]'

interface ShortcutsProps {
  readonly site: Site
  readonly totais: { readonly solucoes: number; readonly servicos: number }
}

/** Atalhos úteis em vez de um beco sem saída (página não encontrada). */
export function Shortcuts({ site, totais }: ShortcutsProps) {
  const valores = { ...totais, whatsapp: site.contato.whatsappNumero }
  const itens = [...site.atalhos.itens].sort((a, b) => a.ordem - b.ordem)

  return (
    <section
      aria-labelledby="atalhos-titulo"
      className="bg-[linear-gradient(180deg,#ffffff_0%,#EEF7FA_100%)] py-[clamp(56px,6vw,96px)]"
    >
      <div className="container-site flex flex-col gap-8">
        <h2 id="atalhos-titulo" className="display-2 title-bar m-0 text-petrol-900">
          {site.atalhos.titulo}
        </h2>
        <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
          {itens.map((item) => {
            const href = preencher(item.href, valores)
            const externo = /^https?:\/\//.test(href)
            const conteudo = (
              <>
                <span className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#177EAE,#0C6F9B)] text-white">
                    {ICONES[item.icone]}
                  </span>
                  <ArrowUpRight
                    className="size-5 text-azul-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-lg font-bold text-petrol-900">{item.titulo}</span>
                <span className="text-[15px] leading-snug text-ink-600">{preencher(item.texto, valores)}</span>
              </>
            )
            return (
              <li key={item.slug} className="flex">
                {externo ? (
                  <a href={href} target="_blank" rel="noreferrer" className={CARD}>
                    {conteudo}
                  </a>
                ) : (
                  <Link href={href} className={CARD}>
                    {conteudo}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
