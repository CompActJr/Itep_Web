// Tipografia da comunicação atual da ITEP Jr. (Portfólio de Serviços e Instagram): League Gothic nos títulos,
// Montserrat no texto. As fontes vêm do npm (@fontsource), então o build não depende do Google Fonts.
import '@fontsource/league-gothic/400.css'
import '@fontsource-variable/montserrat/wght.css'
import '@fontsource-variable/montserrat/wght-italic.css'
import './globals.css'

import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { FloatingActions } from '@/components/layout/FloatingActions'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { SiteProvider } from '@/components/providers/SiteProvider'
import { getGargalos, getHome, getSite, getSolucoes } from '@/lib/content'
import { OUTRO_GARGALO } from '@/lib/formularios'
import { urlDoSite } from '@/lib/seo'

// Toda página lê o conteúdo por lib/content, que na Fase 2 acessa o MongoDB: sempre no runtime Node.
export const runtime = 'nodejs'
// O site é estático, mas é regenerado uma vez por dia: "anos de mercado" e o ano do rodapé viram sozinhos.
// Na Fase 2 o painel também chama revalidatePath ao salvar (ver README, "Fase 2: cache").
export const revalidate = 86400

export async function generateMetadata(): Promise<Metadata> {
  const [site, home] = await Promise.all([getSite(), getHome()])
  return {
    metadataBase: urlDoSite(site),
    title: { default: home.seo.titulo, template: `%s | ${site.nome}` },
    description: home.seo.descricao,
    applicationName: site.nome,
    openGraph: { type: 'website', locale: 'pt_BR', siteName: site.nome },
  }
}

export const viewport: Viewport = {
  themeColor: '#0c3f51',
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const [site, solucoes, gargalos] = await Promise.all([getSite(), getSolucoes(), getGargalos()])

  return (
    // data-scroll-behavior: o next/link pula direto ao trocar de página, e a rolagem suave fica para as âncoras
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>
        <a
          href="#conteudo"
          className="fixed top-3 left-3 z-[60] -translate-y-24 rounded-full bg-petrol-900 px-4 py-2 text-sm font-semibold text-white focus:translate-y-0"
        >
          {site.interface.pularConteudo}
        </a>
        <SiteProvider site={site} gargaloInicial={gargalos[0]?.slug ?? OUTRO_GARGALO}>
          <Header site={site} />
          <main id="conteudo" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer site={site} solucoes={solucoes} />
          <FloatingActions />
        </SiteProvider>
      </body>
    </html>
  )
}
