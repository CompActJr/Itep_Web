import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { MarkMedallion } from '@/components/paginas/MarkMedallion'
import { TextSections } from '@/components/paginas/TextSections'
import { ProvisionalBadge } from '@/components/ui/ProvisionalBadge'
import { getPoliticaPrivacidade, getSite } from '@/lib/content'
import { metadataDaPagina } from '@/lib/seo'
import { preencher } from '@/lib/text'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  return metadataDaPagina((await getPoliticaPrivacidade()).seo)
}

/** "AAAA-MM-DD" -> "DD/MM/AAAA", sem depender do fuso do servidor. */
function dataBrasileira(iso: string): string {
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

/**
 * Política de Privacidade. O texto atual é provisório: a versão oficial precisa ser redigida e aprovada pela
 * ITEP Jr. antes do lançamento (ver politica-de-privacidade.json).
 */
export default async function PoliticaDePrivacidadePage() {
  const [site, pagina] = await Promise.all([getSite(), getPoliticaPrivacidade()])

  return (
    <>
      <PageHero
        title={pagina.titulo}
        crumbs={[{ label: pagina.titulo }]}
        lead={
          <div className="flex flex-col items-start gap-4">
            <p className="m-0">{pagina.apoio}</p>
            {pagina.atualizadaEm ? (
              <p className="m-0 text-base text-sky-100">
                {preencher(pagina.rotuloAtualizacao, { data: dataBrasileira(pagina.atualizadaEm) })}
              </p>
            ) : null}
            {pagina.provisorio ? <ProvisionalBadge label={site.interface.provisorio} /> : null}
          </div>
        }
        aside={<MarkMedallion />}
        asideOnMobile={false}
      />
      <TextSections secoes={pagina.secoes} rotuloProvisorio={site.interface.provisorio} rotulo={pagina.titulo} />
    </>
  )
}
