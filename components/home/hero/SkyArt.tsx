'use client'

/**
 * Céu do Hero nos azuis do manual: o azul chapado (#177EAE) no alto, para a assinatura branca ganhar presença
 * (manual: marca branca sobre fundo azul), clareando até o azul-gelo atrás do texto.
 * Bancos de nuvem discretos (as nuvens fortes são as do lançamento).
 */
import { motion, type MotionValue } from 'framer-motion'
import type { Ref } from 'react'
import { ItepWordmark } from '@/components/brand/ItepLogo'

interface SkyArtProps {
  /** Opacidade das letras do logotipo (a decolagem as dissolve dentro da pluma). */
  readonly wordmarkOpacity?: MotionValue<number>
  /** Alternativa ao `wordmarkOpacity`: o watermark é animado de fora (Scroll-driven Animations). */
  readonly wordmarkRef?: Ref<HTMLDivElement>
}

export function SkyArt({ wordmarkOpacity, wordmarkRef }: SkyArtProps) {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(180deg,#0C6F9B_0%,#177EAE_14%,#29A3C9_36%,#8FCDE1_64%,#DDF0F6_100%)]">
      <div className="absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(ellipse_42%_48%_at_50%_34%,rgb(255_255_255/0.28),transparent_70%)]" />
      <div className="absolute bottom-[-26%] left-[-18%] h-[58%] w-[70%] bg-[radial-gradient(closest-side,rgb(255_255_255/0.45),transparent)]" />
      <div className="absolute right-[-20%] bottom-[-24%] h-[62%] w-[74%] bg-[radial-gradient(closest-side,rgb(255_255_255/0.5),transparent)]" />
      <div className="absolute bottom-[-34%] left-[18%] h-[52%] w-[64%] bg-[radial-gradient(closest-side,rgb(255_255_255/0.4),transparent)]" />
      {/*
        Letras oficiais do logotipo ("ITEP jr" + "EMPRESA DE CONSULTORIA", Kelson Sans em curvas), em branco.
        Com o símbolo acima, forma a versão vertical da assinatura (manual, Reduções máximas).
      */}
      <motion.div
        ref={wordmarkRef}
        style={wordmarkOpacity ? { opacity: wordmarkOpacity } : undefined}
        className="hero-wordmark absolute left-1/2 -translate-x-1/2 drop-shadow-[0_20px_40px_rgb(12_63_81/0.18)] select-none"
      >
        <ItepWordmark tagline className="h-full w-auto" />
      </motion.div>
    </div>
  )
}
