import type { Metadata } from 'next'
import { BottleneckSection } from '@/components/home/bottlenecks/BottleneckSection'
import { DiagnosticSection } from '@/components/home/contact/DiagnosticSection'
import { DiagnosticFlow } from '@/components/home/diagnostic/DiagnosticFlow'
import { LaunchHero } from '@/components/home/hero/LaunchHero'
import { StoriesSection } from '@/components/home/stories/StoriesSection'
import { MaterialsSection } from '@/components/materiais/MaterialsSection'
import { AboutSummary } from '@/components/quem-somos/About'
import { mapaNomesDosServicos } from '@/lib/catalogo'
import {
  getCases,
  getClientes,
  getContato,
  getDepoimentos,
  getGargalos,
  getHome,
  getMateriais,
  getMateriaisPagina,
  getQuemSomos,
  getServicos,
  getSite,
  getSolucoes,
} from '@/lib/content'
import { resolverMetricas } from '@/lib/metricas'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHome()
  return { title: { absolute: home.seo.titulo }, description: home.seo.descricao }
}

/**
 * Jornada da Home: decolagem -> prova (números + clientes) -> gargalos (com os atalhos das soluções) ->
 * como funciona o diagnóstico -> quem somos -> um depoimento e os cases -> materiais -> formulário.
 * A Home só resume; o detalhe mora nas páginas de Serviços, de cada solução, Quem Somos e Portfólio.
 */
export default async function HomePage() {
  const [
    site,
    home,
    quemSomos,
    gargalos,
    solucoes,
    servicos,
    cases,
    depoimentos,
    clientes,
    materiais,
    materiaisPagina,
    contato,
  ] = await Promise.all([
    getSite(),
    getHome(),
    getQuemSomos(),
    getGargalos(),
    getSolucoes(),
    getServicos(),
    getCases(),
    getDepoimentos(),
    getClientes(),
    getMateriais(),
    getMateriaisPagina(),
    getContato(),
  ])

  return (
    <>
      <LaunchHero
        textos={{ ...home.hero, rolarProxima: site.interface.rolarProxima }}
        prova={{
          titulo: home.prova.titulo,
          tituloSemClientes: home.prova.tituloSemClientes,
          clientesTitulo: home.prova.clientesTitulo,
          metricas: resolverMetricas(home.prova.metricas, site.fundacao),
          clientes,
          rotuloLogo: site.interface.logoDe,
        }}
      />
      <BottleneckSection
        textos={home.gargalos}
        gargalos={gargalos}
        solucoes={solucoes}
        nomesDosServicos={mapaNomesDosServicos(servicos)}
      />
      <DiagnosticFlow textos={home.comoFunciona} />
      <AboutSummary textos={home.quemSomos} foto={quemSomos.equipe} />
      <StoriesSection textos={home.cases} cases={cases} depoimentos={depoimentos} />
      <MaterialsSection
        textos={home.materiais}
        materiais={materiais}
        aviso={materiaisPagina.formularioConectado ? null : materiaisPagina.avisoDesconectado}
        verTodos={materiaisPagina.linkDaHome}
      />
      <DiagnosticSection textos={home.diagnostico} formulario={contato.formulario} gargalos={gargalos} />
    </>
  )
}
