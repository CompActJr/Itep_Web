'use client'

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { WhatsAppGlyph } from '@/components/brand/SocialIcons'
import { useSite } from '@/components/providers/SiteProvider'
import { ROTAS } from '@/lib/rotas'
import { linkWhatsapp } from '@/lib/text'

const ENTER = { opacity: 0, y: 12, scale: 0.9 }
const SHOWN = { opacity: 1, y: 0, scale: 1 }
const EASE = [0.16, 1, 0.3, 1] as const

/**
 * Dock fixo no canto inferior direito: WhatsApp (depois do Hero) e voltar ao topo (a partir da seção de cases).
 * O WhatsApp some enquanto a seção de diagnóstico ou o rodapé estão na tela, onde o contato já aparece em destaque.
 */
export function FloatingActions() {
  const pathname = usePathname()
  const site = useSite()
  const isHome = pathname === ROTAS.inicio
  const { scrollY } = useScroll()
  const reduceMotion = useReducedMotion()
  const [pastHero, setPastHero] = useState(!isHome)
  const [showTop, setShowTop] = useState(false)
  const [covered, setCovered] = useState(false)

  const measure = useCallback(
    (scroll: number) => {
      const vh = window.innerHeight
      const hero = !isHome || scroll > vh * 0.95
      // Voltar ao topo: só quando a seção "Cases" cruza o meio da tela (cerca de metade da página).
      // Sem essa seção (outras rotas), cai para quase duas telas de rolagem.
      const cases = document.getElementById('cases')
      const top = cases ? cases.getBoundingClientRect().top <= vh * 0.5 : scroll > vh * 1.8
      setPastHero((current) => (current === hero ? current : hero))
      setShowTop((current) => (current === top ? current : top))
    },
    [isHome],
  )

  useMotionValueEvent(scrollY, 'change', measure)

  useEffect(() => {
    // Primeira medida no próximo quadro (a página pode ter aberto já rolada, por uma âncora)
    const frame = requestAnimationFrame(() => measure(window.scrollY))
    const targets = [document.getElementById('diagnostico'), document.querySelector('footer')].filter(
      (element): element is HTMLElement => element instanceof HTMLElement,
    )
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      setCovered(visible.size > 0)
    })
    for (const target of targets) observer.observe(target)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      setCovered(false)
    }
  }, [measure, pathname])

  const showWhatsApp = pastHero && !covered

  const goTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
    document.getElementById('conteudo')?.focus({ preventScroll: true })
  }

  return (
    <div className="pointer-events-none fixed right-[max(16px,env(safe-area-inset-right))] bottom-[max(16px,env(safe-area-inset-bottom))] z-30 flex flex-col items-end gap-3 md:right-6 md:bottom-6">
      <AnimatePresence>
        {showWhatsApp ? (
          <motion.div
            key="whatsapp"
            layout
            className="pointer-events-auto"
            initial={ENTER}
            animate={SHOWN}
            exit={ENTER}
            transition={{ duration: 0.22, ease: EASE }}
          >
            <a
              href={linkWhatsapp(site.contato.whatsappNumero, site.mensagensWhatsapp.flutuante)}
              target="_blank"
              rel="noreferrer"
              aria-label={site.interface.falarWhatsapp}
              title={site.interface.falarWhatsapp}
              className="flex size-12 items-center justify-center rounded-full bg-[#1a9b4a] text-white shadow-[0_14px_30px_-10px_rgb(12_63_81/0.6)] ring-2 ring-white/80 transition-colors hover:bg-[#13803c] md:size-14"
            >
              <WhatsAppGlyph className="size-6 md:size-7" />
            </a>
          </motion.div>
        ) : null}
        {showTop ? (
          <motion.div
            key="voltar-topo"
            layout
            className="pointer-events-auto"
            initial={ENTER}
            animate={SHOWN}
            exit={ENTER}
            transition={{ duration: 0.22, ease: EASE }}
          >
            <button
              type="button"
              onClick={goTop}
              aria-label={site.interface.voltarTopo}
              title={site.interface.voltarTopo}
              className="group flex size-12 items-center justify-center rounded-full bg-azul-700 text-white shadow-[0_14px_30px_-10px_rgb(12_63_81/0.6)] ring-2 ring-white/70 transition-colors hover:bg-petrol-800 md:size-14"
            >
              <ArrowUp
                className="size-5 transition-transform group-hover:-translate-y-0.5 md:size-6"
                aria-hidden="true"
              />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
