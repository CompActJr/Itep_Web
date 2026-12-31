import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { RecruitmentCard } from '@/components/blocos/RecruitmentCard'
import { Squiggle } from '@/components/brand/Squiggle'
import { ProofSection } from '@/components/home/proof/ProofSection'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHero } from '@/components/layout/PageHero'
import { SectionLink } from '@/components/layout/SectionLink'
import { AboutCollage, AboutIntro, CrewPhotos, Differentials, ValuesPanel } from '@/components/quem-somos/About'
import { buttonClass } from '@/components/ui/Button'
import { getClientes, getHome, getQuemSomos, getSite } from '@/lib/content'
import { resolverMetricas } from '@/lib/metricas'
import { metadataDaPagina } from '@/lib/seo'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  return metadataDaPagina((await getQuemSomos()).seo)
}

/**
 * Página Quem Somos: o que a Home só resume (números, fotos, diferencial e valores). Abre com a foto da
 * equipe na lâmina da marca e segue com os cartões de números da Home; o convite do Processo Seletivo é um
 * cartão de céu com o lema "Foguete não tem ré.".
 */
export default async function QuemSomosPage() {
  const [site, home, pagina, clientes] = await Promise.all([getSite(), getHome(), getQuemSomos(), getClientes()])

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
          <a href="#valores" className={buttonClass('ghost-dark', 'lg')}>
            {pagina.acoes.valores}
          </a>
        </div>
      </PageHero>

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
