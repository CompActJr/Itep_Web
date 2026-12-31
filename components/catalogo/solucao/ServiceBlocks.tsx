'use client'

import { ArrowRight, ChevronDown, Info } from 'lucide-react'
import { useEffect } from 'react'
import { Squiggle } from '@/components/brand/Squiggle'
import { DiagnosticLink } from '@/components/catalogo/DiagnosticLink'
import { GargaloChips } from '@/components/catalogo/GargaloChips'
import { buttonClass } from '@/components/ui/Button'
import { RichText } from '@/components/ui/RichText'
import type { Catalogo, Gargalo, Servico } from '@/lib/content/schemas'

interface ServiceBlocksProps {
  readonly servicos: readonly Servico[]
  /** slug do serviço -> gargalos em que ele aparece (lib/catalogo.ts, mapaGargalosDoServico). */
  readonly gargalosPorServico: Readonly<Record<string, readonly Pick<Gargalo, 'slug' | 'rotulo'>[]>>
  /** Gargalo marcado no formulário quando o serviço não aparece em nenhum (o primeiro da solução). */
  readonly gargaloDaSolucao: string | undefined
  readonly titulo: string
  readonly apoio: string
  readonly textos: Catalogo['servico']
}

/** Divide a descrição em parágrafos (linha em branco entre eles), como em servicos.json. */
function paragrafosDe(descricao: string | null): string[] {
  return descricao?.split(/\n{2,}/).filter((paragrafo) => paragrafo.trim().length > 0) ?? []
}

/**
 * Serviços de uma solução como blocos expansíveis (<details>): fechado, o bloco mostra o nome e o resumo de
 * uma linha; aberto, as ferramentas, a descrição completa (ou o aviso de descrição pendente), os gargalos em
 * que o serviço ajuda e o atalho para o diagnóstico. Serviço não tem página própria: o endereço dele é
 * /solucoes/<solução>#<serviço> (lib/rotas.ts, rotaServico), e quem chega por esse endereço encontra o
 * bloco já aberto. Sem JavaScript os blocos continuam abrindo e fechando.
 */
export function ServiceBlocks({
  servicos,
  gargalosPorServico,
  gargaloDaSolucao,
  titulo,
  apoio,
  textos,
}: ServiceBlocksProps) {
  // Abre o bloco do serviço da âncora: ao chegar na página e a cada troca de âncora na mesma página.
  useEffect(() => {
    const abrirDaAncora = () => {
      const alvo = decodeURIComponent(window.location.hash.slice(1))
      if (!alvo) return
      const bloco = document.getElementById(alvo)
      if (!(bloco instanceof HTMLDetailsElement)) return
      bloco.open = true
      bloco.scrollIntoView({ block: 'start' })
    }
    abrirDaAncora()
    window.addEventListener('hashchange', abrirDaAncora)
    return () => window.removeEventListener('hashchange', abrirDaAncora)
  }, [])

  return (
    <section
      id="servicos-da-solucao"
      aria-labelledby="servicos-titulo"
      className="relative isolate scroll-mt-[calc(var(--nav-h)+16px)] overflow-hidden bg-paper py-[clamp(56px,6vw,96px)]"
    >
      <Squiggle
        variant="loop"
        weight={26}
        className="pointer-events-none absolute -top-10 -right-28 -z-10 w-[clamp(320px,38vw,580px)]"
      />
      <div className="container-site flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <h2 id="servicos-titulo" className="display-2 title-bar m-0 text-petrol-900">
            {titulo}
          </h2>
          <p className="m-0 max-w-[52ch] text-lg text-ink-600">{apoio}</p>
        </div>

        <ol className="m-0 flex max-w-[980px] list-none flex-col gap-3 p-0">
          {servicos.map((servico, index) => {
            const paragrafos = paragrafosDe(servico.descricao)
            const gargalos = gargalosPorServico[servico.slug] ?? []
            return (
              <li key={servico.slug}>
                <details
                  id={servico.slug}
                  className="group/servico scroll-mt-[calc(var(--nav-h)+16px)] overflow-hidden rounded-[24px] bg-white ring-1 ring-line transition-shadow target:ring-2 target:ring-azul-400 open:shadow-[0_30px_60px_-40px_rgb(12_63_81/0.6)] open:ring-sky-200"
                >
                  <summary className="flex cursor-pointer list-none items-start gap-4 rounded-[24px] p-5 md:gap-5 md:p-6 [&::-webkit-details-marker]:hidden">
                    <span
                      aria-hidden="true"
                      className="font-wide w-[2ch] shrink-0 text-[clamp(32px,3vw,44px)] leading-[0.85] text-sky-200 group-open/servico:text-azul-400"
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <h3 className="m-0 font-sans text-[18px] leading-snug font-bold text-petrol-900">
                        {servico.nome}
                      </h3>
                      <span className="text-[15px] leading-relaxed text-azul-800">{servico.resumo}</span>
                    </span>
                    <ChevronDown
                      className="mt-1 size-5 shrink-0 text-azul-700 transition-transform group-open/servico:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>

                  <div className="grid gap-6 border-t border-line px-5 pt-5 pb-6 md:grid-cols-2 md:px-6 md:pl-[calc(24px+2ch+20px)]">
                    <div className="flex flex-col gap-2">
                      <h4 className="m-0 font-sans text-sm font-bold tracking-[0.06em] text-ink-600 uppercase">
                        {textos.ferramentasTitulo}
                      </h4>
                      <p className="m-0 text-[16px] leading-relaxed text-ink-700">{servico.ferramentas}</p>
                      <p className="m-0 text-[13px] text-ink-600">{textos.ferramentasApoio}</p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <h4 className="m-0 font-sans text-sm font-bold tracking-[0.06em] text-ink-600 uppercase">
                        {textos.escopoTitulo}
                      </h4>
                      {paragrafos.length > 0 ? (
                        paragrafos.map((paragrafo) => (
                          <p key={paragrafo} className="m-0 text-[16px] leading-relaxed text-ink-700">
                            <RichText text={paragrafo} strongClassName="font-bold text-petrol-900" />
                          </p>
                        ))
                      ) : (
                        <p className="m-0 flex items-start gap-3 rounded-[18px] border-2 border-dashed border-azul-400/50 bg-sky-50 p-4 text-[15px] leading-relaxed text-ink-700">
                          <Info className="mt-0.5 size-5 shrink-0 text-azul-700" aria-hidden="true" />
                          {textos.descricaoPendente}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-4 md:col-span-2 md:flex-row md:items-end md:justify-between">
                      {gargalos.length > 0 ? (
                        <div className="flex flex-col gap-2">
                          <h4 className="m-0 font-sans text-sm font-bold tracking-[0.06em] text-ink-600 uppercase">
                            {textos.gargalosTitulo}
                          </h4>
                          <GargaloChips gargalos={gargalos} rotulo={textos.gargalosTitulo} />
                        </div>
                      ) : (
                        <span />
                      )}
                      <DiagnosticLink
                        gargalo={gargalos[0]?.slug ?? gargaloDaSolucao}
                        className={buttonClass('accent', 'md', 'w-fit shrink-0')}
                      >
                        {textos.acaoPrincipal}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </DiagnosticLink>
                    </div>
                  </div>
                </details>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
