import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { RecruitmentCard } from '@/components/about/About'
import { InstagramGlyph } from '@/components/brand/SocialIcons'
import { PageHero } from '@/components/layout/PageHero'
import { MarkMedallion } from '@/components/paginas/MarkMedallion'
import { TextSections } from '@/components/paginas/TextSections'
import { buttonClass } from '@/components/ui/Button'
import { ProvisionalBadge } from '@/components/ui/ProvisionalBadge'
import { getProcessoSeletivo, getQuemSomos, getSite } from '@/lib/content'
import { ROTAS } from '@/lib/rotas'
import { metadataDaPagina } from '@/lib/seo'
import { preencher } from '@/lib/text'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  return metadataDaPagina((await getProcessoSeletivo()).seo)
}

/**
 * Página do Processo Seletivo (para estudantes, não para o cliente). As datas de cada edição saem no
 * Instagram da ITEP Jr., então ele é a ação principal. O texto ainda é provisório (ver processo-seletivo.json).
 */
export default async function ProcessoSeletivoPage() {
  const [site, pagina, quemSomos] = await Promise.all([getSite(), getProcessoSeletivo(), getQuemSomos()])
  const instagram = site.redes.find((rede) => rede.slug === 'instagram')

  return (
    <>
      <PageHero
        title={pagina.titulo}
        crumbs={[{ label: pagina.titulo }]}
        lead={
          <div className="flex flex-col items-start gap-4">
            <p className="m-0">{pagina.apoio}</p>
            {pagina.provisorio ? <ProvisionalBadge label={site.interface.provisorio} /> : null}
          </div>
        }
        aside={<MarkMedallion />}
        asideOnMobile={false}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          {instagram ? (
            <a href={instagram.url} target="_blank" rel="noreferrer" className={buttonClass('light', 'lg')}>
              <InstagramGlyph className="size-5" />
              {preencher(pagina.acoes.instagram, { usuario: instagram.usuario })}
            </a>
          ) : null}
          <Link href={`${ROTAS.quemSomos}#valores`} className={buttonClass('ghost-dark', 'lg')}>
            {pagina.acoes.valores}
            <ArrowRight className="size-[18px]" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <TextSections secoes={pagina.secoes} rotuloProvisorio={site.interface.provisorio} rotulo={pagina.titulo} />

      <section aria-labelledby="ps-convite-titulo" className="bg-white py-[clamp(40px,5vw,72px)]">
        <div className="container-site">
          <RecruitmentCard
            titleId="ps-convite-titulo"
            textos={{ ...pagina.convite, instagram: quemSomos.processoSeletivo.instagram }}
            instagram={instagram}
          />
        </div>
      </section>
    </>
  )
}
