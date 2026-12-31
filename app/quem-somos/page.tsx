import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { RecruitmentCard } from '@/components/blocos/RecruitmentCard'
import { Squiggle } from '@/components/brand/Squiggle'
import { ProofSection } from '@/components/home/proof/ProofSection'
import { CtaBand } from '@/components/layout/CtaBand'
import { HERO_GRADIENT } from '@/components/layout/heroGradient'
import { PageHero } from '@/components/layout/PageHero'
import { SectionLink } from '@/components/layout/SectionLink'
import { AboutCollage, AboutIntro, CrewPhotos, Differentials, ValuesPanel } from '@/components/quem-somos/About'
import { TeamTopics } from '@/components/quem-somos/TeamTopics'
import { buttonClass } from '@/components/ui/Button'
import { ProvisionalBadge } from '@/components/ui/ProvisionalBadge'
import { RichText } from '@/components/ui/RichText'
import { cn } from '@/lib/cn'
import { getClientes, getHome, getMembros, getQuemSomos, getSite } from '@/lib/content'
import { resolverMetricas } from '@/lib/metricas'
import { metadataDaPagina } from '@/lib/seo'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  return metadataDaPagina((await getQuemSomos()).seo)
}

/**
 * Página Quem Somos: abre com a foto da equipe na lâmina da marca e segue com as duas seções da página —
 * Nossa Cultura (texto de exemplo, provisório) e Quem Somos (os tópicos por diretoria, cada um com o
 * foguetinho que atravessa a tela e os membros com foto, nome e função) — antes das seções que já existiam:
 * números, fotos da tripulação, diferencial, valores e o convite do Processo Seletivo ("Foguete não tem ré.").
 */
export default async function QuemSomosPage() {
  const [site, home, pagina, clientes, membros] = await Promise.all([
    getSite(),
    getHome(),
    getQuemSomos(),
    getClientes(),
    getMembros(),
  ])
  const culturaParagrafos = pagina.cultura.texto.split(/\n{2,}/).filter((paragrafo) => paragrafo.trim().length > 0)

  return (
    <>
      <PageHero
        title={pagina.titulo}
        crumbs={[{ label: pagina.titulo }]}
        lead={<AboutIntro texto={pagina.introducao} />}
        aside={<AboutCollage foto={pagina.equipe} />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <SectionLink section="diagnostico" className={buttonClass('light', 'lg')}>
            {pagina.acoes.agendar}
            <ArrowRight className="size-[18px]" aria-hidden="true" />
          </SectionLink>
        </div>
      </PageHero>

      {/* Nossa cultura: texto de exemplo até a ITEP Jr. aprovar a versão oficial (content/quem-somos.json) */}
      <section
        id="nossa-cultura"
        aria-labelledby="nossa-cultura-titulo"
        className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#EEF7FA_100%)] py-[clamp(56px,6vw,96px)]"
      >
        <Squiggle
          variant="wave"
          weight={26}
          className="pointer-events-none absolute -top-16 -right-24 -z-10 w-[clamp(320px,38vw,560px)]"
        />
        <div className="container-site grid gap-8 lg:grid-cols-12 lg:gap-12">
          <header className="flex flex-col items-start gap-4 lg:col-span-5">
            <h2 id="nossa-cultura-titulo" className="display-2 title-bar m-0 text-petrol-900">
              {pagina.cultura.titulo}
            </h2>
            {pagina.cultura.provisorio ? <ProvisionalBadge label={site.interface.provisorio} /> : null}
            <p className="m-0 max-w-[36ch] text-lg text-ink-600">{pagina.cultura.apoio}</p>
          </header>
          <div className="flex flex-col gap-4 lg:col-span-7">
            {culturaParagrafos.map((paragrafo) => (
              <p key={paragrafo} className="m-0 text-[17px] leading-relaxed text-ink-700">
                <RichText text={paragrafo} strongClassName="font-bold text-petrol-900" />
              </p>
            ))}
          </div>
        </div>
      </section>

      {/*
        Quem somos: a faixa escura da marca (a mesma lâmina do PageHero) para o foguetinho branco aparecer,
        com os tópicos por diretoria. O fundo decorativo fica num contêiner próprio com overflow-hidden; o
        foguete anda fora dele e pode atravessar até a borda direita da tela, além da margem do site.
      */}
      <section
        id="equipe"
        aria-labelledby="equipe-titulo"
        className={cn('on-dark relative isolate overflow-x-clip py-[clamp(56px,6vw,96px)] text-white', HERO_GRADIENT)}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="itep-pattern-dark absolute inset-0" />
          <Squiggle
            tone="dark"
            variant="curl"
            weight={26}
            className="absolute -top-12 -right-24 w-[clamp(320px,40vw,620px)]"
          />
          <Squiggle
            tone="dark"
            variant="wave"
            weight={26}
            className="absolute -bottom-28 left-[18%] hidden w-[clamp(340px,40vw,620px)] md:block"
          />
        </div>
        <div className="container-site flex flex-col gap-10">
          <header className="flex flex-col gap-3">
            <h2 id="equipe-titulo" className="display-2 title-bar m-0 text-white">
              {pagina.diretorias.titulo}
            </h2>
            <p className="m-0 max-w-[62ch] text-lg text-sky-100">{pagina.diretorias.apoio}</p>
          </header>
          <TeamTopics diretorias={pagina.diretorias} membros={membros} fotoPendente={site.interface.fotoPendente} />
        </div>
      </section>

      <ProofSection
        variant="flow"
        showClients={false}
        dados={{
          titulo: home.prova.titulo,
          tituloSemClientes: home.prova.tituloSemClientes,
          clientesTitulo: home.prova.clientesTitulo,
          metricas: resolverMetricas(home.prova.metricas, site.fundacao),
          clientes,
          rotuloLogo: site.interface.logoDe,
        }}
      />

      <section
        aria-labelledby="dia-a-dia-titulo"
        className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#EEF7FA_100%)] py-[clamp(56px,6vw,96px)]"
      >
        <Squiggle
          variant="wave"
          weight={26}
          className="pointer-events-none absolute -top-16 -right-24 -z-10 w-[clamp(320px,38vw,560px)]"
        />
        <div className="container-site flex flex-col gap-8">
          <h2 id="dia-a-dia-titulo" className="display-2 title-bar m-0 text-petrol-900">
            {pagina.tripulacao.titulo}
          </h2>
          <CrewPhotos fotos={pagina.tripulacao.fotos} fotoPendente={site.interface.fotoPendente} />
        </div>
      </section>

      <section aria-labelledby="diferencial-titulo" className="bg-white py-[clamp(56px,6vw,96px)]">
        <div className="container-site flex flex-col gap-8">
          <h2 id="diferencial-titulo" className="display-2 title-bar m-0 text-petrol-900">
            {pagina.diferencial.titulo}
          </h2>
          {/* O que já está nos cartões de números desta página (a nota 9,8) não se repete aqui */}
          <Differentials itens={pagina.diferencial.itens} ocultar={pagina.diferencial.ocultarNaPagina} />
        </div>
      </section>

      <section
        id="valores"
        aria-label={pagina.valores.titulo}
        className="scroll-mt-[calc(var(--nav-h)+16px)] bg-white pb-[clamp(40px,5vw,72px)]"
      >
        <div className="container-site">
          <ValuesPanel valores={pagina.valores} />
        </div>
      </section>

      <section aria-labelledby="ps-pagina-titulo" className="bg-white pb-[clamp(40px,5vw,72px)]">
        <div className="container-site">
          <RecruitmentCard
            textos={pagina.processoSeletivo}
            instagram={site.redes.find((rede) => rede.slug === 'instagram')}
          />
        </div>
      </section>

      <CtaBand />
    </>
  )
}
