import { Clock, Mail, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import type { ReactNode } from 'react'
import { WhatsAppGlyph } from '@/components/brand/SocialIcons'
import { ContactForm } from '@/components/contato/ContactForm'
import { PageHero } from '@/components/layout/PageHero'
import { MarkMedallion } from '@/components/paginas/MarkMedallion'
import { getContato, getGargalos, getSite } from '@/lib/content'
import { metadataDaPagina } from '@/lib/seo'
import { linkWhatsapp, preencher } from '@/lib/text'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  return metadataDaPagina((await getContato()).seo)
}

/** Mesma medida do padding vertical da seção: a foto sangra até a borda inferior. */
const SECTION_PAD = 'clamp(64px,7vw,104px)'

/**
 * Página Contato: o mesmo formulário da Home (envia para /api/contato) ao lado dos outros canais, no céu
 * claro do fechamento da Home, com o rosto da equipe pisando na borda.
 */
export default async function ContatoPage() {
  const [site, pagina, gargalos] = await Promise.all([getSite(), getContato(), getGargalos()])
  const { contato, endereco } = site
  const foto = site.imagens.pessoaEquipe

  return (
    <>
      <PageHero
        title={pagina.titulo}
        crumbs={[{ label: pagina.titulo }]}
        lead={<p className="m-0">{pagina.apoio}</p>}
        aside={<MarkMedallion />}
        asideOnMobile={false}
      />

      <section
        aria-label={pagina.titulo}
        className="relative overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#DDF0F6_30%,#8FCDE1_62%,#29A3C9_86%,#177EAE_100%)]"
        style={{ paddingBlock: SECTION_PAD }}
      >
        <div className="container-site relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-x-16 lg:gap-y-8">
          <div className="flex flex-col gap-6 lg:col-start-1 lg:row-start-1">
            <h2 id="canais-titulo" className="display-2 title-bar m-0 text-petrol-900">
              {pagina.canais.titulo}
            </h2>
            <ul className="m-0 flex max-w-md list-none flex-col gap-3 p-0">
              <Canal
                icone={<WhatsAppGlyph className="size-6" />}
                titulo={pagina.canais.whatsapp}
                href={linkWhatsapp(contato.whatsappNumero, site.mensagensWhatsapp.agendar)}
                externo
              >
                {contato.whatsappExibicao}
              </Canal>
              <Canal
                icone={<Mail className="size-6" aria-hidden="true" />}
                titulo={pagina.canais.email}
                href={`mailto:${contato.email}`}
              >
                {contato.email}
              </Canal>
              <Canal icone={<Clock className="size-6" aria-hidden="true" />} titulo={pagina.canais.horario}>
                {contato.horario}
              </Canal>
              <Canal icone={<MapPin className="size-6" aria-hidden="true" />} titulo={pagina.canais.endereco}>
                <address className="not-italic">
                  {endereco.rua}, {endereco.instituicaoSigla}
                  <br />
                  {preencher(site.rodape.cidadeCep, {
                    cidade: endereco.cidade,
                    estado: endereco.estado,
                    cep: endereco.cep,
                  })}
                </address>
              </Canal>
            </ul>
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <ContactForm textos={pagina.formulario} gargalos={gargalos} labelledBy="pagina-titulo" />
          </div>

          <div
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
          </div>
        </div>
      </section>
    </>
  )
}

interface CanalProps {
  readonly icone: ReactNode
  readonly titulo: string
  readonly href?: string
  readonly externo?: boolean
  readonly children: ReactNode
}

/** Um canal de contato no cartão branco do atalho de WhatsApp da Home. */
function Canal({ icone, titulo, href, externo = false, children }: CanalProps) {
  const conteudo = (
    <>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-petrol-900 text-white">
        {icone}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="font-semibold text-petrol-900">{titulo}</span>
        <span className="text-[15px] break-words text-ink-600">{children}</span>
      </span>
    </>
  )
  const classe =
    'group flex w-full items-center gap-4 rounded-3xl bg-white p-4 ring-1 ring-line transition-shadow hover:shadow-[0_20px_40px_-28px_rgb(12_63_81/0.6)]'
  return (
    <li className="flex">
      {href ? (
        <a href={href} className={classe} {...(externo ? { target: '_blank', rel: 'noreferrer' } : {})}>
          {conteudo}
        </a>
      ) : (
        <div className={classe}>{conteudo}</div>
      )}
    </li>
  )
}
