'use client'

import { useInView, useReducedMotion } from 'framer-motion'
import Image from 'next/image'
import { useRef } from 'react'
import type { Cliente } from '@/lib/content/schemas'
import { preencher } from '@/lib/text'

interface ClientsMarqueeProps {
  readonly titulo: string
  readonly clientes: readonly Cliente[]
  /** "Logo {nome}", texto alternativo das logos. */
  readonly rotuloLogo: string
  readonly paused?: boolean
}

/**
 * Carrossel contínuo de empresas atendidas. Pausa no hover/foco; vira lista rolável com movimento reduzido.
 * Fora da tela (ou ainda escondido no Hero) a animação para: no celular, uma faixa de ~6.000px
 * animando sem ninguém ver só gasta GPU e bateria.
 */
export function ClientsMarquee({ titulo, clientes, rotuloLogo, paused = false }: ClientsMarqueeProps) {
  const reduceMotion = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const onScreen = useInView(trackRef, { margin: '120px 0px' })

  return (
    <div className="flex flex-col gap-5">
      <div className="container-site flex items-end justify-between gap-6">
        {/* Título do slide do portfólio */}
        <h3 className="font-wide m-0 text-[28px] leading-none text-petrol-900 uppercase md:text-[clamp(28px,4.4svh,40px)]">
          {titulo}
        </h3>
      </div>

      {reduceMotion ? (
        <div className="container-site">
          <ul className="flex snap-x gap-3 overflow-x-auto pb-3">
            {clientes.map((client) => (
              <ClientCard key={client.slug} client={client} rotuloLogo={rotuloLogo} />
            ))}
          </ul>
        </div>
      ) : (
        <div
          ref={trackRef}
          className="group marquee-mask overflow-hidden py-1"
          style={{ ['--marquee-duration' as string]: `${clientes.length * 3}s` }}
        >
          <div
            className="flex w-max animate-marquee group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]"
            style={paused || !onScreen ? { animationPlayState: 'paused' } : undefined}
          >
            <ul className="flex gap-3 pr-3">
              {clientes.map((client) => (
                <ClientCard key={client.slug} client={client} rotuloLogo={rotuloLogo} />
              ))}
            </ul>
            <ul className="flex gap-3 pr-3" aria-hidden="true">
              {clientes.map((client) => (
                <ClientCard key={client.slug} client={client} rotuloLogo={rotuloLogo} decorative />
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

interface ClientCardProps {
  readonly client: Cliente
  readonly rotuloLogo: string
  readonly decorative?: boolean
}

function ClientCard({ client, rotuloLogo, decorative = false }: ClientCardProps) {
  return (
    <li
      className="flex h-[72px] w-[140px] shrink-0 snap-start items-center justify-center rounded-[18px] bg-white px-4 py-2.5 ring-1 ring-line transition-shadow hover:shadow-[0_16px_32px_-20px_rgb(12_63_81/0.45)] md:h-[clamp(72px,10svh,92px)] md:w-[clamp(140px,17svh,172px)]"
      title={decorative ? undefined : client.segmento ? `${client.nome} · ${client.segmento}` : client.nome}
    >
      <ClientLogo client={client} rotuloLogo={rotuloLogo} decorative={decorative} />
    </li>
  )
}

function ClientLogo({ client, rotuloLogo, decorative = false }: ClientCardProps) {
  if (!client.logo) {
    return (
      <span
        className="text-center text-sm leading-tight font-bold text-petrol-900"
        aria-hidden={decorative || undefined}
      >
        {client.nome}
      </span>
    )
  }

  return (
    // Logos têm proporções variadas: ocupam a caixa do cartão sem distorcer
    <span className="relative block size-full">
      <Image
        src={client.logo}
        alt={decorative ? '' : preencher(rotuloLogo, { nome: client.nome })}
        fill
        // A faixa anda: sem o carregamento preguiçoso, as logos não "piscam" ao entrar
        loading="eager"
        sizes="172px"
        className="object-contain"
      />
    </span>
  )
}
