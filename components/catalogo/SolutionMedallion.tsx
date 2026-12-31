'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { SolutionIcon } from '@/components/brand/IconTile'
import type { Gargalo, Solucao } from '@/lib/content/schemas'

interface SolutionMedallionProps {
  readonly pillar: Solucao
  readonly serviceCount: number
  readonly bottlenecks: readonly Pick<Gargalo, 'slug' | 'rotulo'>[]
  /** "serviços" (content/catalogo.json). */
  readonly servicosRotulo: string
}

const EASE = [0.16, 1, 0.3, 1] as const

/**
 * Visual da página de solução: o círculo da solução (o mesmo do portfólio) ampliado como um
 * medalhão, com a rota pontilhada da marca girando em volta e o pequeno foguete em órbita. Em volta
 * flutuam o número de serviços (no tom dos cartões de números da Home) e os gargalos que a solução resolve.
 */
export function SolutionMedallion({ pillar, serviceCount, bottlenecks, servicosRotulo }: SolutionMedallionProps) {
  const reduce = useReducedMotion()
  const float = (delay: number) =>
    reduce
      ? {}
      : {
          animate: { y: [0, -7, 0] },
          transition: { duration: 6, ease: 'easeInOut' as const, repeat: Infinity, delay },
        }

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      {/* Anel pontilhado (a rota dos posts) girando devagar, com o foguete preso a ele */}
      <div aria-hidden="true" className="absolute inset-[4%] motion-safe:animate-[spin_70s_linear_infinite]">
        <svg viewBox="0 0 200 200" className="size-full overflow-visible">
          <circle
            cx="100"
            cy="100"
            r="96"
            fill="none"
            stroke="rgb(255 255 255 / 0.42)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="0 7.2"
          />
        </svg>
        <span className="absolute top-1/2 left-0 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgb(0_0_0/0.3)]">
          <svg viewBox="0 0 24 24" className="size-5">
            <polygon points="12,2 22,21 16.5,21 12,12 7.5,21 2,21" fill="#0C6F9B" />
          </svg>
        </span>
      </div>
      <div aria-hidden="true" className="absolute inset-[17%] rounded-full bg-white/6 ring-1 ring-white/15" />
      <div
        aria-hidden="true"
        className="absolute inset-[27%] rounded-full bg-[radial-gradient(closest-side,rgb(143_205_225/0.35),transparent)]"
      />
      <div className="absolute inset-[30%] flex items-center justify-center">
        {/* Centro branco com o ícone azul: o contraste que faz o medalhão saltar da lâmina */}
        <SolutionIcon
          icon={pillar.icone}
          look="soft"
          className="size-full shadow-[0_40px_80px_-30px_rgb(0_0_0/0.75)] ring-8 ring-white/15"
        />
      </div>

      {/* Número de serviços: o cartão branco dos números da Home */}
      <motion.a
        href="#servicos-da-solucao"
        className="absolute top-[6%] left-[-2%] flex flex-col gap-1 rounded-[20px] bg-white px-4 py-3 text-petrol-900 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.65)] transition-transform hover:-translate-y-0.5"
        {...float(0)}
      >
        <span className="font-wide text-[44px] leading-[0.85]">{serviceCount}</span>
        <span className="text-[13px] font-medium text-ink-600">{servicosRotulo}</span>
      </motion.a>

      {/* Gargalos que esta solução resolve: levam ao painel "O que muda na prática" */}
      <ul className="absolute right-[-4%] bottom-[4%] m-0 flex list-none flex-col items-end gap-2 p-0">
        {bottlenecks.map((item, index) => (
          <motion.li
            key={item.slug}
            initial={reduce ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.7 + index * 0.15 }}
          >
            <motion.a
              href="#gargalos-da-solucao"
              className="flex items-center gap-2.5 rounded-full bg-white py-2 pr-4 pl-3 text-sm font-semibold text-petrol-900 shadow-[0_18px_40px_-20px_rgb(0_0_0/0.7)] transition-colors hover:bg-sky-100"
              {...float(1.2 + index * 0.8)}
            >
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full bg-alert shadow-[0_0_0_4px_rgb(181_58_10/0.15)]"
              />
              {item.rotulo}
            </motion.a>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
