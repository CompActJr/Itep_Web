import { GargaloChips } from '@/components/catalogo/GargaloChips'
import type { Catalogo, Gargalo } from '@/lib/content/schemas'

interface SolutionBottlenecksProps {
  readonly gargalos: readonly Pick<Gargalo, 'slug' | 'rotulo'>[]
  readonly textos: Pick<Catalogo['solucao'], 'gargalosTitulo' | 'gargalosApoio'>
}

/**
 * Os gargalos que a solução resolve, numa linha só. Cada um leva ao painel Antes/Depois da Home, que é o
 * único lugar onde o painel completo aparece. Não aparece se a solução não tiver gargalos.
 */
export function SolutionBottlenecks({ gargalos, textos }: SolutionBottlenecksProps) {
  if (gargalos.length === 0) return null

  return (
    <section
      id="gargalos-da-solucao"
      aria-labelledby="gargalos-titulo"
      className="scroll-mt-[calc(var(--nav-h)+16px)] bg-white py-[clamp(36px,4vw,56px)]"
    >
      <div className="container-site">
        <div className="flex flex-col gap-4 rounded-[28px] bg-sky-50 p-[clamp(20px,2.4vw,32px)] ring-1 ring-sky-200 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <div className="flex flex-col gap-1">
            <h2 id="gargalos-titulo" className="m-0 font-sans text-xl leading-snug font-bold text-petrol-900">
              {textos.gargalosTitulo}
            </h2>
            <p className="m-0 text-[15px] text-ink-600">{textos.gargalosApoio}</p>
          </div>
          <GargaloChips gargalos={gargalos} rotulo={textos.gargalosTitulo} className="lg:justify-end" />
        </div>
      </div>
    </section>
  )
}
