import type { Metadata } from 'next'
import Link from 'next/link'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHero } from '@/components/layout/PageHero'
import { MaterialList } from '@/components/materiais/MaterialList'
import { ProvisionalBadge } from '@/components/ui/ProvisionalBadge'
import { getHome, getMateriais, getMateriaisPagina, getServicos, getSite } from '@/lib/content'
import { rotaServico } from '@/lib/rotas'
import { metadataDaPagina } from '@/lib/seo'
import { preencher } from '@/lib/text'

export const runtime = 'nodejs'

export async function generateMetadata(): Promise<Metadata> {
  return metadataDaPagina((await getMateriaisPagina()).seo)
}

/**
 * Página de materiais gratuitos: a lista completa, com descrição e serviço relacionado. O botão leva à página de
 * download do material; sem link em materiais.json, abre o formulário (desabilitado até ser conectado).
 */
export default async function MateriaisPage() {
  const [site, home, pagina, materiais, servicos] = await Promise.all([
    getSite(),
    getHome(),
    getMateriaisPagina(),
    getMateriais(),
    getServicos(),
  ])

  const detalhes = Object.fromEntries(
    materiais.map((material) => {
      const servico = servicos.find((item) => item.slug === material.servico)
      return [
        material.slug,
        <div key={material.slug} className="flex flex-col items-start gap-1.5">
          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-petrol-900">
            {pagina.tipos[material.tipo]}
          </span>
          <p className="m-0 text-[15px] leading-snug text-ink-600">{material.descricao}</p>
          {servico ? (
            <Link
              href={rotaServico(servico)}
              className="rounded-md text-sm font-semibold text-azul-700 hover:underline"
            >
              {preencher(pagina.lista.verServico, { nome: servico.nome })}
            </Link>
          ) : null}
        </div>,
      ]
    }),
  )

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
      />

      <section aria-labelledby="materiais-lista-titulo" className="bg-white py-[clamp(48px,6vw,96px)]">
        <div className="container-site flex max-w-[960px] flex-col gap-8">
          <h2 id="materiais-lista-titulo" className="display-2 title-bar m-0 text-petrol-900">
            {pagina.lista.titulo}
          </h2>
          <MaterialList
            textos={home.materiais}
            materiais={materiais}
            aviso={pagina.formularioConectado ? null : pagina.avisoDesconectado}
            detalhes={detalhes}
          />
        </div>
      </section>

      <CtaBand />
    </>
  )
}
