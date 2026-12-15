'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { WhatsAppGlyph } from '@/components/brand/SocialIcons'
import { ContactForm } from '@/components/contato/ContactForm'
import { useSite } from '@/components/providers/SiteProvider'
import { RichText } from '@/components/ui/RichText'
import type { FormularioContatoTextos, Gargalo, Home, Imagem } from '@/lib/content/schemas'
import { linkWhatsapp } from '@/lib/text'

interface DiagnosticSectionProps {
  readonly textos: Home['diagnostico']
  readonly formulario: FormularioContatoTextos
  readonly gargalos: readonly Pick<Gargalo, 'slug' | 'rotulo'>[]
}

/** Mesma medida do padding vertical da seção: a foto sangra até a borda inferior. */
const SECTION_PAD = 'clamp(64px,7vw,104px)'

/**
 * Rosto da equipe ao lado do formulário, no ponto de maior hesitação da página.
 * O PNG termina cortado reto embaixo, então ele "pisa" na borda da seção.
 */
function TeamPhoto({ foto }: { readonly foto: Imagem }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      style={{ marginBottom: `calc(-1 * ${SECTION_PAD})` }}
      className="pointer-events-none flex justify-center self-end lg:col-start-1 lg:row-start-2 lg:justify-start"
    >
      <Image
        src={foto.src}
        width={foto.largura}
        height={foto.altura}
        alt={foto.alt}
        sizes="360px"
        className="block h-auto w-[min(78vw,320px)] select-none lg:w-[min(100%,360px)]"
      />
    </motion.div>
  )
}

/**
 * Fechamento da jornada: formulário enxuto + atalho direto para WhatsApp.
 * E-mail, horário e endereço ficam no rodapé, logo abaixo.
 */
export function DiagnosticSection({ textos, formulario, gargalos }: DiagnosticSectionProps) {
  const site = useSite()
  return (
    <section
      id="diagnostico"
      aria-labelledby="diagnostico-titulo"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#DDF0F6_30%,#8FCDE1_62%,#29A3C9_86%,#177EAE_100%)] py-[clamp(64px,7vw,104px)]"
    >
      <div className="container-site relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-x-16 lg:gap-y-8">
        <div className="flex flex-col gap-8 lg:col-start-1 lg:row-start-1">
          <header className="flex flex-col gap-4">
            <h2 id="diagnostico-titulo" className="display-2 title-bar m-0">
              {textos.titulo}
            </h2>
            {/* Versão curta da chamada final do Portfólio de Serviços (o original fica em site.json, chamadaFinal) */}
            <p className="m-0 max-w-[44ch] text-lg leading-relaxed text-ink-700">
              <RichText text={textos.apoio} strongClassName="font-bold text-petrol-900" />
            </p>
          </header>

          <a
            href={linkWhatsapp(site.contato.whatsappNumero, site.mensagensWhatsapp.agendar)}
            target="_blank"
            rel="noreferrer"
            className="group flex w-full max-w-md items-center gap-4 rounded-3xl bg-white p-4 ring-1 ring-line transition-shadow hover:shadow-[0_20px_40px_-28px_rgb(12_63_81/0.6)]"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-petrol-900 text-white">
              <WhatsAppGlyph className="size-6" />
            </span>
            <span className="flex flex-col">
              <span className="font-semibold text-petrol-900">{textos.whatsappTitulo}</span>
              <span className="text-[15px] text-ink-600">
                {site.menu.whatsapp} {site.contato.whatsappExibicao}
              </span>
            </span>
          </a>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <ContactForm textos={formulario} gargalos={gargalos} labelledBy="diagnostico-titulo" />
        </div>

        <TeamPhoto foto={site.imagens.pessoaEquipe} />
      </div>
    </section>
  )
}
