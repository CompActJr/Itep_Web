'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { Children, type ReactNode } from 'react'
import Link from 'next/link'
import { ItepMark } from '@/components/brand/ItepMark'
import { Squiggle } from '@/components/brand/Squiggle'
import { useSite } from '@/components/providers/SiteProvider'
import { cn } from '@/lib/cn'
import { ROTAS } from '@/lib/rotas'

interface Crumb {
  readonly label: string
  readonly href?: string
}

interface PageHeroProps {
  readonly title: string
  readonly lead?: ReactNode
  /** Trilha depois de "Início". O último item é a página atual. */
  readonly crumbs: readonly Crumb[]
  /** Ícone ou selo à esquerda do título (ex.: círculo da solução). */
  readonly badge?: ReactNode
  /** Ações (botões) abaixo do texto. */
  readonly children?: ReactNode
  /** Visual próprio da página, à direita no desktop. */
  readonly aside?: ReactNode
  /** `false` esconde o visual no celular, para a abertura caber em uma tela. */
  readonly asideOnMobile?: boolean
}

import { HERO_GRADIENT } from './heroGradient'

const EASE = [0.16, 1, 0.3, 1] as const

/**
 * Abertura das páginas internas. A página vira uma continuação da Home: a lâmina escura da marca
 * com o padrão de chevrons, os rabiscos dos posts, o símbolo branco ao fundo e a base arredondada, como
 * a seção de gargalos. Título em League Gothic branco, e à direita um visual próprio de cada página.
 * A navbar fica transparente com links brancos por cima, como no Hero da Home.
 */
export function PageHero({ title, lead, crumbs, badge, children, aside, asideOnMobile = true }: PageHeroProps) {
  const reduce = useReducedMotion()
  const { interface: textos } = useSite()
  const rise = (index: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, ease: EASE, delay: 0.05 + index * 0.07 },
        }

  return (
    <section
      aria-labelledby="pagina-titulo"
      data-page-hero=""
      className={cn(
        'on-dark relative isolate overflow-hidden rounded-b-[clamp(28px,4vw,56px)] text-white',
        HERO_GRADIENT,
        'pt-[calc(var(--nav-h)+clamp(24px,4vw,56px))] pb-[clamp(44px,6vw,88px)]',
      )}
    >
      <div aria-hidden="true" className="itep-pattern-dark absolute inset-0 -z-10" />
      {/* Brilho do céu atrás do visual: lembra a luz do Hero da Home */}
      <div
        aria-hidden="true"
        className="absolute top-[8%] right-[-12%] -z-10 hidden h-[90%] w-[64%] bg-[radial-gradient(closest-side,rgb(143_205_225/0.22),transparent)] lg:block"
      />
      <ItepMark
        tone="white"
        className="pointer-events-none absolute -bottom-[18%] -left-[6%] -z-10 h-[clamp(260px,34vw,520px)] w-auto opacity-[0.05]"
      />
      <Squiggle
        tone="dark"
        variant="curl"
        weight={26}
        className="pointer-events-none absolute -top-12 -right-24 -z-10 w-[clamp(320px,40vw,620px)]"
      />
      <Squiggle
        tone="dark"
        variant="wave"
        weight={26}
        className="pointer-events-none absolute -bottom-28 left-[22%] -z-10 hidden w-[clamp(340px,40vw,620px)] md:block"
      />

      <div
        className={cn(
          'container-site grid items-center gap-10',
          aside ? 'lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14' : undefined,
        )}
      >
        <div className="flex min-w-0 flex-col gap-5">
          <motion.nav aria-label={textos.trilha} {...rise(0)}>
            <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0 text-sm text-sky-100">
              <li>
                <Link href={ROTAS.inicio} className="rounded-md hover:text-white hover:underline">
                  {textos.inicio}
                </Link>
              </li>
              {crumbs.map((crumb, index) => {
                const last = index === crumbs.length - 1
                return (
                  <li key={crumb.label} className="flex items-center gap-1">
                    <ChevronRight className="size-3.5 text-sky-300" aria-hidden="true" />
                    {last || !crumb.href ? (
                      <span aria-current={last ? 'page' : undefined} className={last ? 'font-semibold text-white' : ''}>
                        {crumb.label}
                      </span>
                    ) : (
                      <Link href={crumb.href} className="rounded-md hover:text-white hover:underline">
                        {crumb.label}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ol>
          </motion.nav>
          {/* Celular estreito: o selo fica acima do título, para nomes longos ("Produtividade") não estourarem */}
          <motion.div
            className="flex flex-col items-start gap-4 min-[420px]:flex-row min-[420px]:items-center md:gap-5"
            {...rise(1)}
          >
            {badge}
            <h1
              id="pagina-titulo"
              className="title-bar m-0 min-w-0 text-[clamp(46px,6.4vw,96px)] leading-[0.92] text-balance text-white"
            >
              {title}
            </h1>
          </motion.div>
          {lead ? (
            <motion.div className="m-0 max-w-[52ch] text-lg leading-relaxed text-sky-100 md:text-xl" {...rise(2)}>
              {lead}
            </motion.div>
          ) : null}
          {Children.count(children) > 0 ? (
            <motion.div className="mt-1" {...rise(3)}>
              {children}
            </motion.div>
          ) : null}
        </div>
        {aside ? (
          <motion.div
            className={cn(
              'min-w-0',
              // Celular deitado (pouca altura): só o texto, para a abertura não passar de uma tela
              asideOnMobile ? 'max-lg:[@media(max-height:520px)]:hidden' : 'hidden lg:block',
            )}
            {...(reduce
              ? {}
              : {
                  initial: { opacity: 0, y: 28, scale: 0.97 },
                  animate: { opacity: 1, y: 0, scale: 1 },
                  transition: { duration: 0.9, ease: EASE, delay: 0.18 },
                })}
          >
            {aside}
          </motion.div>
        ) : null}
      </div>
    </section>
  )
}
