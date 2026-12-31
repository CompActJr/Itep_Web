import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { RecruitmentCard } from '@/components/blocos/RecruitmentCard'
import { InstagramGlyph } from '@/components/brand/SocialIcons'
import { PageHero } from '@/components/layout/PageHero'
import { CartaoInscricoes } from '@/components/processo-seletivo/CartaoInscricoes'
import { Condicoes } from '@/components/processo-seletivo/Condicoes'
import { Etapas } from '@/components/processo-seletivo/Etapas'
import { Motivos } from '@/components/processo-seletivo/Motivos'
import { Perguntas } from '@/components/processo-seletivo/Perguntas'
import { buttonClass } from '@/components/ui/Button'
import { ProvisionalBadge } from '@/components/ui/ProvisionalBadge'
import { getProcessoSeletivo, getQuemSomos, getSite } from '@/lib/content'
import { metadataDaPagina } from '@/lib/seo'
import { preencher } from '@/lib/text'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  return metadataDaPagina((await getProcessoSeletivo()).seo)
}

/**
 * Página do Processo Seletivo (para estudantes, não para o cliente). A situação das inscrições vem de
 * processo-seletivo.json: com elas abertas, o formulário é a ação principal; fora disso, o Instagram,
 * onde saem as datas de cada edição.
 */
export default async function ProcessoSeletivoPage() {
  const [site, pagina, quemSomos] = await Promise.all([getSite(), getProcessoSeletivo(), getQuemSomos()])
  const instagram = site.redes.find((rede) => rede.slug === 'instagram')
  const rotuloProvisorio = site.interface.provisorio
  const { inscricoes } = pagina
  const formulario = inscricoes.situacao === 'abertas' ? inscricoes.formulario : null

  return (
    <>
      <PageHero
        title={pagina.titulo}
        crumbs={[{ label: pagina.titulo }]}
        lead={
          <div className="flex flex-col items-start gap-4">
            <p className="m-0">{pagina.apoio}</p>
            {pagina.provisorio ? <ProvisionalBadge label={rotuloProvisorio} /> : null}
          </div>
        }
        aside={<CartaoInscricoes inscricoes={inscricoes} />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          {formulario ? (
            <a href={formulario} target="_blank" rel="noreferrer" className={buttonClass('light', 'lg')}>
              {pagina.acoes.inscrever}
              <ArrowRight className="size-[18px]" aria-hidden="true" />
            </a>
          ) : null}
          {instagram ? (
            <a
              href={instagram.url}
              target="_blank"
              rel="noreferrer"
              className={buttonClass(formulario ? 'ghost-dark' : 'light', 'lg')}
            >
              <InstagramGlyph className="size-5" />
              {preencher(pagina.acoes.instagram, { usuario: instagram.usuario })}
            </a>
          ) : null}
          <a href="#etapas" className={buttonClass('ghost-dark', 'lg')}>
            {pagina.acoes.etapas}
          </a>
        </div>
      </PageHero>

      <Condicoes condicoes={pagina.condicoes} rotuloProvisorio={rotuloProvisorio} />
      <Motivos motivos={pagina.motivos} acaoValores={pagina.acoes.valores} rotuloProvisorio={rotuloProvisorio} />
      <Etapas etapas={pagina.etapas} rotuloProvisorio={rotuloProvisorio} />
      <Perguntas perguntas={pagina.perguntas} rotuloProvisorio={rotuloProvisorio} />

      <section aria-labelledby="ps-convite-titulo" className="bg-white pb-[clamp(40px,5vw,72px)]">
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
