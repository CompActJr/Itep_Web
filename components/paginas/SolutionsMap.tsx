'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { SolutionIcon } from '@/components/brand/IconTile'
import type { Catalogo, Solucao } from '@/lib/content/schemas'
import { rotaSolucao } from '@/lib/rotas'

interface SolutionsMapProps {
  readonly solucoes: readonly Solucao[]
  readonly totalDeServicos: number
  readonly textos: Pick<Catalogo['indice'], 'mapaRotulo' | 'solucoesRotulo' | 'servicosRotulo'>
}

/**
 * Paradas da rota no viewBox 500 x 400: sobe da esquerda para a direita, como a decolagem da Home.
 * Desenhada para as cinco soluções; uma sexta solução precisa de mais uma parada aqui.
 */
const STOPS: readonly (readonly [number, number])[] = [
  [74, 318],
  [182, 222],
  [292, 276],
  [366, 150],
  [446, 62],
]
/** Ponta da rota, depois da última parada: onde fica o pequeno foguete. */
const TIP: readonly [number, number] = [486, 18]

/** Curva suave que passa por todas as paradas (Catmull-Rom convertido em Bézier cúbica). */
function smoothPath(points: readonly (readonly [number, number])[]): string {
  const p = points
  let d = `M${p[0]![0]} ${p[0]![1]}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i]!
    const p1 = p[i]!
    const p2 = p[i + 1]!
    const p3 = p[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0]!.toFixed(1)} ${c1[1]!.toFixed(1)} ${c2[0]!.toFixed(1)} ${c2[1]!.toFixed(1)} ${p2[0]} ${p2[1]}`
  }
  return d
}

const ROUTE = smoothPath([...STOPS, TIP])
const EASE = [0.16, 1, 0.3, 1] as const

/**
 * Visual da página Serviços: as cinco soluções como paradas de uma rota pontilhada que sobe até o
 * foguete, a mesma linguagem da trilha do "Como funciona" e da decolagem do Hero. A rota se desenha ao
 * abrir a página e cada parada leva à sua solução.
 */
export function SolutionsMap({ solucoes, totalDeServicos, textos }: SolutionsMapProps) {
  const reduce = useReducedMotion()

  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[580px]">
      {/* Números do catálogo, no espaço livre acima do começo da rota */}
      <dl className="absolute top-[2%] left-0 m-0 flex gap-3">
        <div className="flex flex-col gap-1 rounded-[20px] bg-white px-4 py-3 text-petrol-900 shadow-[0_24px_48px_-28px_rgb(0_0_0/0.6)]">
          <dt className="order-2 text-[13px] font-medium text-ink-600">{textos.solucoesRotulo}</dt>
          <dd className="font-wide m-0 text-[44px] leading-[0.85]">{solucoes.length}</dd>
        </div>
        <div className="flex flex-col gap-1 rounded-[20px] bg-sky-100 px-4 py-3 text-petrol-900 shadow-[0_24px_48px_-28px_rgb(0_0_0/0.6)] ring-1 ring-sky-200">
          <dt className="order-2 text-[13px] font-medium text-ink-600">{textos.servicosRotulo}</dt>
          <dd className="font-wide m-0 text-[44px] leading-[0.85]">{totalDeServicos}</dd>
        </div>
      </dl>

      <svg viewBox="0 0 500 400" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        <path
          d={ROUTE}
          fill="none"
          stroke="rgb(255 255 255 / 0.4)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="0 13"
        />
        <motion.path
          d={ROUTE}
          fill="none"
          stroke="#8FCDE1"
          strokeWidth="3"
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, ease: EASE, delay: 0.3 }}
        />
      </svg>

      {/* Pequeno foguete da marca na ponta da rota (o mesmo marcador da trilha do diagnóstico) */}
      <motion.span
        aria-hidden="true"
        className="absolute flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgb(0_0_0/0.3)]"
        style={{ left: `${(TIP[0] / 500) * 100}%`, top: `${(TIP[1] / 400) * 100}%` }}
        initial={reduce ? false : { opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE, delay: 1.9 }}
      >
        <svg viewBox="0 0 24 24" className="size-5">
          <polygon points="12,2 22,21 16.5,21 12,12 7.5,21 2,21" fill="#0C6F9B" />
        </svg>
      </motion.span>

      <nav aria-label={textos.mapaRotulo}>
        <ol className="m-0 list-none p-0">
          {solucoes.map((pillar, index) => {
            const [x, y] = STOPS[index] ?? [0, 0]
            return (
              <motion.li
                key={pillar.slug}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${(x / 500) * 100}%`, top: `${(y / 400) * 100}%` }}
                initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, ease: EASE, delay: 0.45 + index * 0.28 }}
              >
                <Link
                  href={rotaSolucao(pillar.slug)}
                  className="group relative flex flex-col items-center rounded-full"
                >
                  <SolutionIcon
                    icon={pillar.icone}
                    className="size-[clamp(54px,5vw,68px)] shadow-[0_14px_30px_-10px_rgb(0_0_0/0.55)] ring-4 ring-white/15 transition-transform duration-300 group-hover:scale-110"
                  />
                  <span className="absolute top-full mt-2 rounded-full bg-petrol-900/70 px-3 py-1 text-sm font-semibold whitespace-nowrap text-white ring-1 ring-white/20 backdrop-blur-sm transition-colors group-hover:bg-white group-hover:text-petrol-900">
                    {pillar.nomeCurto}
                  </span>
                </Link>
              </motion.li>
            )
          })}
        </ol>
      </nav>
    </div>
  )
}
