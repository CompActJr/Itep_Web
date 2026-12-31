import { ProvisionalBadge } from '@/components/ui/ProvisionalBadge'
import { RichText } from '@/components/ui/RichText'

interface Secao {
  readonly slug: string
  readonly ordem: number
  readonly titulo: string
  readonly texto: string
  readonly provisorio: boolean
}

interface TextSectionsProps {
  readonly secoes: readonly Secao[]
  /** Selo das seções provisórias (content/site.json, interface.provisorio). */
  readonly rotuloProvisorio: string
  /** Título da lista, só para leitores de tela. */
  readonly rotulo: string
}

/**
 * Seções de texto corrido (Processo Seletivo, Política de Privacidade) em cartões numerados, no mesmo
 * desenho das dores da página de solução. Parágrafos separados por linha em branco no JSON.
 */
export function TextSections({ secoes, rotuloProvisorio, rotulo }: TextSectionsProps) {
  const ordenadas = [...secoes].sort((a, b) => a.ordem - b.ordem)
  return (
    <section
      aria-label={rotulo}
      className="bg-[linear-gradient(180deg,#ffffff_0%,#EEF7FA_100%)] py-[clamp(56px,6vw,96px)]"
    >
      <ol className="container-site m-0 flex list-none flex-col gap-4 p-0">
        {ordenadas.map((secao, index) => (
          <li
            key={secao.slug}
            id={secao.slug}
            className="grid scroll-mt-[calc(var(--nav-h)+16px)] gap-4 rounded-[28px] bg-white p-[clamp(22px,3vw,36px)] shadow-[0_18px_40px_-34px_rgb(12_63_81/0.6)] ring-1 ring-sky-200 md:grid-cols-[auto_minmax(0,1fr)] md:gap-6"
          >
            <span
              aria-hidden="true"
              className="font-label flex size-12 shrink-0 items-center justify-center rounded-full bg-petrol-900 text-sm text-white shadow-[0_0_0_6px_rgb(41_163_201/0.18)]"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="flex max-w-[70ch] flex-col gap-3">
              <h2 className="m-0 font-sans text-[clamp(22px,2.2vw,28px)] leading-tight font-bold tracking-[-0.015em] normal-case">
                {secao.titulo}
              </h2>
              {secao.provisorio ? <ProvisionalBadge label={rotuloProvisorio} /> : null}
              {secao.texto
                .split(/\n{2,}/)
                .filter((paragrafo) => paragrafo.trim().length > 0)
                .map((paragrafo) => (
                  <p key={paragrafo} className="m-0 text-[17px] leading-relaxed text-ink-700">
                    <RichText text={paragrafo} strongClassName="font-bold text-petrol-900" />
                  </p>
                ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
