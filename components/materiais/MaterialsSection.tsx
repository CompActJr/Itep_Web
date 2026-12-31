import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import type { Home, Material } from '@/lib/content/schemas'
import { ROTAS } from '@/lib/rotas'
import { MaterialList } from './MaterialList'

interface MaterialsSectionProps {
  readonly textos: Home['materiais']
  readonly materiais: readonly Material[]
  readonly aviso: string | null
  readonly verTodos: string
}

/** Materiais gratuitos na Home (micro-conversão): a lista resumida e o caminho para /materiais. */
export function MaterialsSection({ textos, materiais, aviso, verTodos }: MaterialsSectionProps) {
  return (
    <section id="materiais" aria-labelledby="materiais-titulo" className="bg-white py-[clamp(56px,7vw,104px)]">
      <div className="container-site grid gap-8 lg:grid-cols-12 lg:gap-12">
        <header className="flex flex-col items-start gap-3 lg:col-span-4">
          <h2 id="materiais-titulo" className="display-2 title-bar m-0">
            {textos.titulo}
          </h2>
          <p className="m-0 text-lg text-ink-600">{textos.apoio}</p>
          <Link
            href={ROTAS.materiais}
            className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-azul-700 hover:underline"
          >
            {verTodos}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </header>

        <MaterialList textos={textos} materiais={materiais} aviso={aviso} className="lg:col-span-8" />
      </div>
    </section>
  )
}
