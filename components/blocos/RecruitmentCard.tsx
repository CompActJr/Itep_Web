import { ArrowRight, GraduationCap } from 'lucide-react'
import { ItepMark } from '@/components/brand/ItepMark'
import { InstagramGlyph } from '@/components/brand/SocialIcons'
import { Squiggle } from '@/components/brand/Squiggle'
import { ButtonLink } from '@/components/ui/Button'
import type { QuemSomos, Site } from '@/lib/content/schemas'
import { ROTAS } from '@/lib/rotas'
import { preencher } from '@/lib/text'

interface RecruitmentCardProps {
  readonly textos: Pick<QuemSomos['processoSeletivo'], 'publico' | 'titulo' | 'lema' | 'lemaDestaque'> & {
    /** Botão principal (some na própria página do Processo Seletivo). */
    readonly acao?: string
    /** "Datas no {usuario}" */
    readonly instagram: string
  }
  readonly instagram: Site['redes'][number] | undefined
  readonly titleId?: string
}

/**
 * Convite do Processo Seletivo, no céu claro da Home (o mesmo degradê do fechamento), com o lema
 * "Foguete não tem ré." em League Gothic e o símbolo branco ao fundo. É para estudantes, não para o
 * cliente: aparece no Quem somos e na página do Processo Seletivo.
 */
export function RecruitmentCard({ textos, instagram, titleId = 'ps-pagina-titulo' }: RecruitmentCardProps) {
  return (
    <div className="relative isolate grid items-center gap-8 overflow-hidden rounded-[clamp(28px,3vw,44px)] bg-[linear-gradient(135deg,#EEF7FA_0%,#BFE5EF_48%,#8FCDE1_100%)] p-[clamp(28px,4vw,56px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <ItepMark
        tone="white"
        className="pointer-events-none absolute -right-10 -bottom-20 -z-10 h-[clamp(260px,30vw,400px)] w-auto opacity-70"
      />
      <Squiggle
        variant="loop"
        weight={24}
        className="pointer-events-none absolute -top-14 left-[38%] -z-10 w-[clamp(300px,34vw,460px)]"
      />
      <div className="flex flex-col items-start gap-5">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-sm font-semibold text-azul-800">
          <GraduationCap className="size-4" aria-hidden="true" />
          {textos.publico}
        </span>
        <h2 id={titleId} className="m-0 max-w-[12ch] text-[clamp(40px,4.4vw,64px)] leading-[0.94] text-petrol-900">
          {textos.titulo}
        </h2>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {textos.acao ? (
            <ButtonLink href={ROTAS.processoSeletivo} variant="primary">
              {textos.acao}
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          ) : null}
          {instagram ? (
            <a
              href={instagram.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full font-semibold text-petrol-900 hover:text-azul-800"
            >
              <InstagramGlyph className="size-4" />
              {preencher(textos.instagram, { usuario: instagram.usuario })}
            </a>
          ) : null}
        </div>
      </div>
      <p className="font-wide m-0 text-[clamp(56px,7vw,112px)] leading-[0.86] text-petrol-900 uppercase lg:text-right">
        {textos.lema} <span className="text-azul-700">{textos.lemaDestaque}</span>
      </p>
    </div>
  )
}
