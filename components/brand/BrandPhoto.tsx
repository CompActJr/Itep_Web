import { Camera } from 'lucide-react'
import type { CSSProperties } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/cn'
import { Squiggle } from './Squiggle'

interface BrandPhotoProps {
  /** Caminho da foto. Sem ele o componente vira um espaço reservado, pronto para receber a foto. */
  readonly src?: string | null
  readonly alt: string
  readonly width?: number
  readonly height?: number
  /** Nome curto da foto que deve entrar aqui (aparece no espaço reservado, até 4 palavras). */
  readonly slot: string
  /**
   * Especificação para a ITEP (cena, orientação, tamanho). Não aparece como texto na página, só em
   * `data-photo-spec` e no `title` (`pendingTitle`, já montado com o texto de content/site.json).
   */
  readonly spec?: string | null
  readonly pendingTitle?: string
  /**
   * `natural`: cores reais com o degradê da marca subindo da base (fotos de pessoas).
   * `azul`: foto em monocromia azul, a "imagem com filtro azul" do manual (pág. 14).
   */
  readonly filter?: 'natural' | 'azul'
  readonly className?: string
  readonly imgClassName?: string
  /** Legenda curta sobre a foto (canto inferior esquerdo). */
  readonly caption?: string | null
  readonly priority?: boolean
  readonly style?: CSSProperties
  /** `sizes` do next/image quando a moldura é menor que a da página (ex.: cards de membros). */
  readonly sizes?: string
}

/**
 * Moldura de foto da marca: cantos generosos, um rabisco dos posts no canto e o tratamento de cor do manual.
 * Pensada para a ITEP trocar o arquivo sem mexer no layout (proporção fixa pelo container).
 */
export function BrandPhoto({
  src,
  alt,
  width,
  height,
  slot,
  spec,
  pendingTitle,
  filter = 'natural',
  className,
  imgClassName,
  caption,
  priority = false,
  style,
  sizes,
}: BrandPhotoProps) {
  if (!src) {
    return (
      <figure
        data-photo-slot={slot}
        data-photo-spec={spec ?? undefined}
        title={pendingTitle}
        style={style}
        className={cn(
          'relative m-0 flex items-center justify-center overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#DDF0F6,#BFE5EF)] p-6 ring-1 ring-sky-200',
          className,
        )}
      >
        <div className="absolute inset-3 rounded-[20px] border-2 border-dashed border-azul-400/60" aria-hidden="true" />
        <Squiggle variant="curl" className="absolute -top-6 -right-10 w-48" />
        <figcaption className="relative flex flex-col items-center gap-2 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-white text-azul-700 ring-1 ring-sky-200">
            <Camera className="size-6" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold text-azul-800">{slot}</span>
        </figcaption>
      </figure>
    )
  }

  return (
    <figure style={style} className={cn('relative m-0 overflow-hidden rounded-[28px] bg-petrol-900', className)}>
      <Image
        src={src}
        alt={alt}
        // Sem dimensões conhecidas a foto preenche a moldura (a proporção vem do className)
        {...(width && height ? { width, height } : { fill: true })}
        priority={priority}
        sizes={sizes ?? '(min-width: 1024px) 620px, 100vw'}
        className={cn(
          'size-full object-cover',
          filter === 'azul' && 'opacity-90 mix-blend-luminosity grayscale',
          imgClassName,
        )}
      />
      {filter === 'azul' ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(120deg,rgb(41_163_201/0.55),rgb(12_63_81/0.65))] mix-blend-multiply"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,rgb(12_63_81/0.78),transparent)]"
        />
      )}
      <Squiggle
        variant="curl"
        tone="dark"
        weight={18}
        className="pointer-events-none absolute -top-8 -right-10 w-[min(46%,220px)] opacity-90"
      />
      {caption ? (
        // Legenda numa pílula escura; sobre a foto o branco solto ficava abaixo de 4,5:1 em alguns pontos
        <figcaption className="absolute bottom-4 left-4 rounded-full bg-petrol-900/80 px-3 py-1 text-sm font-semibold text-white">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
