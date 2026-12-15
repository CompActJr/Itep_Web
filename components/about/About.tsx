import { ArrowRight, GraduationCap } from 'lucide-react'
import Link from 'next/link'
import { BrandPhoto } from '@/components/brand/BrandPhoto'
import { ValueIconTile } from '@/components/brand/IconTile'
import { ItepMark } from '@/components/brand/ItepMark'
import { InstagramGlyph } from '@/components/brand/SocialIcons'
import { Squiggle } from '@/components/brand/Squiggle'
import { ButtonLink } from '@/components/ui/Button'
import { RichText } from '@/components/ui/RichText'
import { cn } from '@/lib/cn'
import type { Home, QuemSomos, Site } from '@/lib/content/schemas'
import { ROTAS } from '@/lib/rotas'
import { preencher } from '@/lib/text'

/**
 * Peças do "Quem somos". A Home usa só o resumo (AboutSummary); a página Quem Somos usa as demais.
 * Todo o texto vem de content/quem-somos.json (e do resumo em content/home.json).
 */

type FotoDaEquipe = QuemSomos['equipe']

/** Abertura da página Quem Somos: a frase do story "Quem somos", em branco sobre a lâmina. */
export function AboutIntro({ texto }: { readonly texto: string }) {
  return (
    <p className="m-0">
      <RichText text={texto} strongClassName="font-bold text-white" />
    </p>
  )
}

/** Visual da abertura do Quem somos: a foto da equipe numa moldura branca levemente inclinada, com o selo da marca. */
export function AboutCollage({ foto }: { readonly foto: FotoDaEquipe }) {
  return (
    <div className="relative mx-auto w-full max-w-[620px] py-4">
      <div className="rotate-[-2deg] rounded-[32px] bg-white p-2 shadow-[0_44px_90px_-40px_rgb(0_0_0/0.75)] transition-transform duration-500 hover:rotate-0">
        <TeamPhoto foto={foto} priority className="rounded-[26px]" />
      </div>
      <span
        aria-hidden="true"
        className="absolute -top-2 -left-4 flex size-[clamp(72px,7.5vw,100px)] items-center justify-center rounded-full bg-white shadow-[0_20px_40px_-18px_rgb(0_0_0/0.6)] ring-[6px] ring-white/25"
      >
        <ItepMark className="h-[52%] w-auto" />
      </span>
      <Squiggle
        tone="dark"
        variant="curl"
        weight={18}
        className="pointer-events-none absolute -top-10 -right-8 w-[46%]"
      />
    </div>
  )
}

interface TeamPhotoProps {
  readonly foto: FotoDaEquipe
  readonly className?: string
  readonly priority?: boolean
}

export function TeamPhoto({ foto, className, priority = false }: TeamPhotoProps) {
  return (
    <BrandPhoto
      priority={priority}
      src={foto.src}
      width={foto.largura}
      height={foto.altura}
      alt={foto.alt}
      slot={foto.legenda}
      caption={foto.legenda}
      className={className}
      // A proporção vem do próprio arquivo: trocar a foto não exige mexer no layout
      style={{ aspectRatio: `${foto.largura} / ${foto.altura}` }}
    />
  )
}

interface CrewPhotosProps {
  readonly fotos: QuemSomos['tripulacao']['fotos']
  /** "Foto pendente: {especificacao}" (content/site.json). */
  readonly fotoPendente: string
}

/** Fotos da Tripulação: as que já existem e espaços reservados para as que a ITEP ainda vai enviar. */
export function CrewPhotos({ fotos, fotoPendente }: CrewPhotosProps) {
  const ordenadas = [...fotos].sort((a, b) => a.ordem - b.ordem)
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ordenadas.map((foto, index) => {
        // A última foto ocupa a linha inteira no tablet quando a grade de duas colunas sobraria com um buraco
        const ultimaSozinha = index === ordenadas.length - 1 && ordenadas.length % 2 === 1
        const className = cn(
          'aspect-[4/3] min-h-[190px]',
          ultimaSozinha && 'sm:col-span-2 sm:aspect-[2/1] lg:col-span-1 lg:aspect-[4/3]',
        )
        if (!foto.imagem) {
          return (
            <BrandPhoto
              key={foto.slug}
              alt=""
              slot={foto.rotulo}
              spec={foto.especificacao}
              pendingTitle={
                foto.especificacao ? preencher(fotoPendente, { especificacao: foto.especificacao }) : undefined
              }
              className={className}
            />
          )
        }
        return (
          <BrandPhoto
            key={foto.slug}
            src={foto.imagem.src}
            width={foto.imagem.largura}
            height={foto.imagem.altura}
            alt={foto.imagem.alt}
            slot={foto.rotulo}
            filter="azul"
            caption={foto.legenda}
            className={className}
          />
        )
      })}
    </div>
  )
}

interface DifferentialsProps {
  readonly itens: QuemSomos['diferencial']['itens']
  /** Slugs que já aparecem na página (no Quem somos, a nota 9,8 está nos cartões de números). */
  readonly ocultar?: readonly string[]
}

/** "Nosso diferencial" do portfólio, cada número num anel (linguagem redonda dos posts). */
export function Differentials({ itens, ocultar = [] }: DifferentialsProps) {
  const items = [...itens].filter((item) => !ocultar.includes(item.slug)).sort((a, b) => a.ordem - b.ordem)
  return (
    <ul
      className={cn(
        'm-0 grid list-none gap-4 p-0 sm:grid-cols-2',
        items.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4',
      )}
    >
      {items.map((item) => (
        <li
          key={item.slug}
          className="group flex flex-col items-center gap-4 rounded-[24px] bg-paper px-5 pt-8 pb-7 text-center transition-transform duration-300 hover:-translate-y-1"
        >
          <span className="flex size-[112px] items-center justify-center rounded-full bg-white shadow-[0_16px_36px_-22px_rgb(12_63_81/0.6)] ring-[6px] ring-sky-200 transition-[box-shadow] duration-300 group-hover:ring-azul-400">
            <span className="font-wide text-[40px] leading-none text-petrol-900">{item.titulo}</span>
          </span>
          <p className="m-0 max-w-[24ch] text-[15px] leading-snug font-medium text-azul-800">{item.texto}</p>
        </li>
      ))}
    </ul>
  )
}

export function ValuesPanel({ valores }: { readonly valores: QuemSomos['valores'] }) {
  const itens = [...valores.itens].sort((a, b) => a.ordem - b.ordem)
  return (
    <div className="on-dark relative isolate overflow-hidden rounded-[clamp(24px,3vw,40px)] bg-[linear-gradient(150deg,#0C6F9B_0%,#0A5D80_45%,#0C3F51_100%)] p-[clamp(24px,4vw,56px)] text-white">
      <Squiggle
        tone="dark"
        variant="curl"
        weight={26}
        className="pointer-events-none absolute -top-10 -right-20 -z-10 w-[clamp(300px,36vw,560px)]"
      />
      <h2 className="display-2 title-bar m-0 text-[clamp(36px,4.2vw,58px)] text-white">{valores.titulo}</h2>
      <ul className="m-0 mt-8 grid list-none gap-x-8 gap-y-7 p-0 md:grid-cols-2 xl:grid-cols-3">
        {itens.map((value) => (
          <li key={value.slug} className="flex gap-4">
            <ValueIconTile icon={value.icone} className="size-12" />
            <div className="flex flex-col gap-1.5">
              <p className="m-0 text-lg leading-tight font-bold text-white">{value.titulo}</p>
              {/* Versão de uma linha; o texto original do story fica em `texto` */}
              <p className="m-0 text-[15px] leading-relaxed text-white">{value.resumo}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

interface AboutSummaryProps {
  readonly textos: Home['quemSomos']
  readonly foto: FotoDaEquipe
}

/** Resumo da Home: título, uma frase e a foto da equipe. O resto fica na página Quem Somos. */
export function AboutSummary({ textos, foto }: AboutSummaryProps) {
  return (
    <section
      id="quem-somos"
      aria-labelledby="quem-somos-titulo"
      className="relative overflow-hidden bg-white py-[clamp(64px,7vw,104px)]"
    >
      <div className="container-site grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col gap-6 lg:col-span-5">
          <h2 id="quem-somos-titulo" className="display-2 title-bar m-0 text-petrol-900">
            {textos.titulo}
          </h2>
          <p className="m-0 text-xl leading-relaxed text-ink-700">
            <RichText text={textos.texto} strongClassName="font-bold text-petrol-900" />
          </p>
          <Link
            href={ROTAS.quemSomos}
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full font-semibold text-azul-800 hover:text-petrol-900"
          >
            {textos.acao}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="lg:col-span-7">
          <TeamPhoto foto={foto} />
        </div>
      </div>
    </section>
  )
}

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
