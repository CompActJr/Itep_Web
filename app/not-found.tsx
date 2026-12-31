import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { MarkMedallion } from '@/components/blocos/MarkMedallion'
import { PageHero } from '@/components/layout/PageHero'
import { Shortcuts } from '@/components/nao-encontrada/Shortcuts'
import { ButtonLink, buttonClass } from '@/components/ui/Button'
import { getServicos, getSite, getSolucoes } from '@/lib/content'
import { ROTAS } from '@/lib/rotas'

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite()
  return { title: site.naoEncontrada.titulo, robots: { index: false } }
}

/** Página não encontrada: a mesma abertura das páginas internas e atalhos úteis em vez de um beco sem saída. */
export default async function NotFound() {
  const [site, solucoes, servicos] = await Promise.all([getSite(), getSolucoes(), getServicos()])
  const textos = site.naoEncontrada

  return (
    <>
      <PageHero
        title={textos.titulo}
        crumbs={[{ label: textos.titulo }]}
        lead={<p className="m-0">{textos.apoio}</p>}
        aside={<MarkMedallion />}
        asideOnMobile={false}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={ROTAS.inicio} variant="light" size="lg">
            <ArrowLeft className="size-[18px]" aria-hidden="true" />
            {textos.voltar}
          </ButtonLink>
          <Link href={ROTAS.solucoes} className={buttonClass('ghost-dark', 'lg')}>
            {textos.verSolucoes}
          </Link>
        </div>
      </PageHero>
      <Shortcuts site={site} totais={{ solucoes: solucoes.length, servicos: servicos.length }} />
    </>
  )
}
