import type { Metadata } from 'next'
import type { Site } from '@/lib/content/schemas'

/** Metadados de uma página a partir do bloco `seo` do conteúdo. O nome do site entra pelo template do layout. */
export function metadataDaPagina(seo: { readonly titulo: string; readonly descricao: string }): Metadata {
  return {
    title: seo.titulo,
    description: seo.descricao,
    openGraph: { title: seo.titulo, description: seo.descricao },
  }
}

/** Endereço público do site (para links absolutos de compartilhamento). */
export function urlDoSite(site: Pick<Site, 'contato'>): URL {
  return new URL(`https://${site.contato.site}`)
}
