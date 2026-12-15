import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import { Squiggle } from '@/components/brand/Squiggle'
import { WhatsAppGlyph } from '@/components/brand/SocialIcons'
import { buttonClass } from '@/components/ui/Button'
import { getSite } from '@/lib/content'
import { linkWhatsapp } from '@/lib/text'
import { HERO_GRADIENT } from './heroGradient'
import { SectionLink } from './SectionLink'

/**
 * Fechamento das páginas internas: a chamada final do Portfólio de Serviços (versão curta), sobre a lâmina da
 * marca, com os rabiscos dos posts e o rosto da equipe pisando na borda, como no fechamento da Home.
 * Leva ao formulário da Home (o gargalo escolhido vai junto).
 */
export async function CtaBand() {
  const site = await getSite()
  const { chamadaFinal, imagens } = site
  const foto = imagens.pessoaEquipe

  return (
    <section aria-labelledby="cta-titulo" className="bg-white py-[clamp(12px,2vw,28px)]">
      <div
        className={`on-dark relative isolate mx-[clamp(8px,1.5vw,24px)] overflow-hidden rounded-[clamp(28px,3vw,48px)] text-white ${HERO_GRADIENT}`}
      >
        <div aria-hidden="true" className="itep-pattern-dark absolute inset-0 -z-10" />
        <Squiggle
          tone="dark"
          variant="loop"
          weight={26}
          className="pointer-events-none absolute -top-8 right-[18%] -z-10 w-[clamp(320px,40vw,620px)]"
        />
        <Squiggle
          tone="dark"
          variant="wave"
          weight={26}
          className="pointer-events-none absolute -bottom-24 -left-24 -z-10 w-[clamp(300px,36vw,560px)]"
        />
        <div className="container-site grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10">
          <div className="flex flex-col gap-7 py-[clamp(48px,6vw,88px)]">
            <div className="flex flex-col gap-3">
              <h2 id="cta-titulo" className="m-0 max-w-[14em] text-[clamp(38px,4.6vw,64px)] leading-[0.96] text-white">
                {chamadaFinal.titulo}
              </h2>
              <p className="m-0 text-lg text-sky-100">{chamadaFinal.apoio}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <SectionLink section="diagnostico" className={buttonClass('light', 'lg', 'whitespace-nowrap')}>
                {chamadaFinal.acaoPrincipal}
                <ArrowRight className="size-[18px]" aria-hidden="true" />
              </SectionLink>
              <a
                href={linkWhatsapp(site.contato.whatsappNumero, site.mensagensWhatsapp.diagnostico)}
                target="_blank"
                rel="noreferrer"
                className={buttonClass('ghost-dark', 'lg', 'whitespace-nowrap')}
              >
                <WhatsAppGlyph className="size-5" />
                {chamadaFinal.acaoWhatsapp}
              </a>
            </div>
          </div>
          <Image
            src={foto.src}
            width={foto.largura}
            height={foto.altura}
            alt={foto.alt}
            sizes="330px"
            className="hidden h-auto w-[clamp(220px,24vw,330px)] self-end select-none md:block"
          />
        </div>
      </div>
    </section>
  )
}
