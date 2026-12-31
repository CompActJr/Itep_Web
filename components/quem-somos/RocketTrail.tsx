'use client'

import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ItepMark } from '@/components/brand/ItepMark'
import { cn } from '@/lib/cn'

/**
 * Foguetinho dos tópicos do Quem Somos. É o mesmo foguete do Hero (símbolo branco, chama e rastro de luz
 * branco-ciano), deitado para voar na horizontal: toda vez que o título do tópico entra na tela, ele sai de
 * trás da palavra e atravessa até o fim da tela, da esquerda para a direita, deixando um rastro que se apaga.
 *
 * A distância é medida na janela (não no contêiner): o foguete passa da margem do site e chega à borda
 * direita da tela, como no lançamento do Hero. Para não sobrar a chama (que fica atrás dele) nem o brilho
 * no canto da tela, ele voa além da borda (`EXIT_OVERSHOOT`) e ainda se dissolve no último trecho do voo.
 * Puramente decorativo (aria-hidden) e parado com movimento reduzido.
 */

/** Voo: acelera como uma decolagem (curva t²) até sair pela borda direita. */
const FLIGHT = { duration: 1.9, ease: [0.45, 0, 0.85, 0.45] as const }

/** Quanto o foguete passa da borda direita: caixa do símbolo + chama + brilho (px). */
const EXIT_OVERSHOOT = 140

export function RocketTrail({ className }: { readonly className?: string }) {
  const reduceMotion = useReducedMotion()
  const anchorRef = useRef<HTMLSpanElement>(null)
  // Dispara ao entrar na tela e de novo a cada nova entrada (once padrão é false), como no "sempre que encontrar"
  const inView = useInView(anchorRef, { amount: 0.6 })
  const [distance, setDistance] = useState(0)

  useEffect(() => {
    if (!inView) return
    const measure = () => {
      const anchor = anchorRef.current
      if (!anchor) return
      setDistance(Math.max(0, window.innerWidth - anchor.getBoundingClientRect().left))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [inView])

  const flying = inView && !reduceMotion && distance > 0
  // O rastro e o foguete percorrem a mesma distância: até a borda da tela e um pouco além, para o foguete
  // (e a chama, que vai atrás dele) sumirem por completo em vez de parar no canto
  const travel = distance > 0 ? distance + EXIT_OVERSHOOT : 0

  return (
    <span
      ref={anchorRef}
      aria-hidden="true"
      className={cn('relative block h-[clamp(34px,4.2vw,48px)] min-w-10 flex-1', className)}
    >
      {/* Rastro: linha de luz que nasce na palavra e cresce atrás do foguete até a borda da tela */}
      <motion.span
        className="absolute top-1/2 left-0 h-[3px] origin-left -translate-y-1/2 rounded-full bg-[linear-gradient(90deg,rgb(255_255_255/0.15),rgb(255_255_255/0.95))] shadow-[0_0_14px_3px_rgb(255_255_255/0.55),0_0_36px_10px_rgb(41_163_201/0.45)] will-change-transform"
        style={{ width: travel }}
        initial={false}
        animate={flying ? { scaleX: 1, opacity: [0, 1, 1, 0] } : { scaleX: 0, opacity: 0 }}
        transition={
          flying
            ? { ...FLIGHT, opacity: { duration: FLIGHT.duration, times: [0, 0.08, 0.72, 1], ease: 'linear' } }
            : { duration: 0 }
        }
      />
      <motion.span
        className="absolute inset-y-0 left-0 flex items-center will-change-transform"
        initial={false}
        // Some no último trecho do voo (já fora da tela) para nunca sobrar chama ou brilho no canto
        animate={flying ? { x: travel, opacity: [1, 1, 0] } : { x: 0, opacity: 1 }}
        transition={
          flying
            ? { ...FLIGHT, opacity: { duration: FLIGHT.duration, times: [0, 0.86, 1], ease: 'linear' } }
            : { duration: 0 }
        }
      >
        <MiniRocket flying={flying} />
      </motion.span>
    </span>
  )
}

/** O foguete do Hero em miniatura: símbolo branco apontando para a direita, com a chama saindo para trás. */
function MiniRocket({ flying }: { readonly flying: boolean }) {
  return (
    <span className="relative block h-[clamp(30px,3.4vw,42px)] w-[clamp(32px,3.7vw,45px)]">
      <motion.span
        className="absolute top-[31%] right-[88%] h-[38%] w-[84%] origin-right will-change-transform"
        initial={false}
        animate={flying ? { scaleX: 1, opacity: 1 } : { scaleX: 0.5, opacity: 0.6 }}
        transition={{ duration: flying ? 0.35 : 0.3, ease: 'easeOut' }}
      >
        <span className="absolute inset-x-[-50%] inset-y-[-90%] bg-[radial-gradient(closest-side,rgb(191_229_239/0.65),transparent)]" />
        <span className="absolute inset-0 bg-[linear-gradient(to_left,#ffffff,rgb(191_229_239/0.95)_32%,rgb(41_163_201/0)_100%)] [clip-path:polygon(100%_18%,100%_82%,0%_50%)]" />
        <span className="absolute inset-0 bg-white [clip-path:polygon(100%_38%,100%_62%,28%_50%)]" />
      </motion.span>
      <ItepMark tone="white" className="h-full w-auto rotate-90 drop-shadow-[0_12px_20px_rgb(12_63_81/0.45)]" />
    </span>
  )
}
