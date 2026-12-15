'use client'

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowRight, GraduationCap, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ItepLogo } from '@/components/brand/ItepLogo'
import { WhatsAppGlyph } from '@/components/brand/SocialIcons'
import { buttonClass } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { Site } from '@/lib/content/schemas'
import { ROTAS } from '@/lib/rotas'
import { linkWhatsapp } from '@/lib/text'
import { SectionLink } from './SectionLink'

type HeaderProps = {
  readonly site: Pick<Site, 'navegacao' | 'menu' | 'contato' | 'mensagensWhatsapp'>
}

/** "Soluções" (/servicos) também fica marcado nas páginas de cada solução e de cada serviço. */
function isCurrent(href: string, pathname: string): boolean {
  if (href.includes('#')) return false
  if (href === ROTAS.servicos) return pathname.startsWith(ROTAS.servicos) || pathname.startsWith('/solucoes/')
  return pathname === href
}

export function Header({ site }: HeaderProps) {
  const pathname = usePathname()
  const isHome = pathname === ROTAS.inicio
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const { menu } = site

  useMotionValueEvent(scrollY, 'change', (value) => setScrolled(value > 8))

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    dialogRef.current?.querySelector<HTMLElement>('a, button')?.focus()
    const toggle = toggleRef.current
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      root.style.overflow = previous
      window.removeEventListener('keydown', onKey)
      toggle?.focus()
    }
  }, [open])

  // Todas as páginas abrem sobre fundo escuro ou céu (Hero da Home, lâmina das internas), então a barra
  // começa transparente com links brancos e fica branca ao rolar.
  const solid = scrolled || open
  const close = () => setOpen(false)
  // Sobre o céu azul do Hero os links ficam brancos, como o logo (o petróleo não tem contraste AA ali)
  const linkTone = solid
    ? 'text-petrol-900/80 hover:bg-petrol-900/5 hover:text-petrol-900'
    : 'text-white hover:bg-white/12 hover:text-white'
  const navegacao = [...site.navegacao].sort((a, b) => a.ordem - b.ordem)

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] transition-[background-color,box-shadow,backdrop-filter] duration-300',
          solid
            ? // Desfoque de fundo só a partir do tablet: no celular, refazer o blur de uma barra larga a cada quadro de rolagem pesa na GPU
              'bg-white/95 shadow-[0_1px_0_rgb(12_63_81/0.08),0_12px_32px_-24px_rgb(12_63_81/0.5)] md:bg-white/85 md:backdrop-blur-xl'
            : // Sobre o céu: véu suave do petróleo no alto para os links brancos passarem de 4,5:1 em qualquer ponto do degradê
              'bg-[linear-gradient(180deg,rgb(6_30_39/0.3),rgb(6_30_39/0))]',
        )}
      >
        <nav aria-label={menu.rotuloNavegacao} className="container-site flex h-full items-center gap-4 xl:gap-6">
          <Link href={ROTAS.inicio} className="flex shrink-0 items-center rounded-lg" aria-label={menu.rotuloInicio}>
            {/*
              Assinatura horizontal oficial. Sobre o céu do Hero, a versão branca (manual: fundos azuis);
              com a barra sólida, a versão colorida. 50px de altura = 154px de largura, acima da redução
              mínima do manual (4 cm).
            */}
            <span className="relative block aspect-[847.3/275.6] h-[50px]">
              <ItepLogo
                tone="white"
                className={cn(
                  'absolute inset-0 h-full w-auto transition-opacity duration-300',
                  solid ? 'opacity-0' : 'opacity-100',
                )}
              />
              <ItepLogo
                className={cn(
                  'absolute inset-0 h-full w-auto transition-opacity duration-300',
                  solid ? 'opacity-100' : 'opacity-0',
                )}
              />
            </span>
          </Link>

          <ul className="ml-1 hidden items-center gap-0 lg:flex xl:ml-2 xl:gap-0.5">
            {navegacao.map((item) => {
              const current = isCurrent(item.href, pathname)
              return (
                <li key={item.slug}>
                  <Link
                    href={item.href}
                    aria-current={current ? 'page' : undefined}
                    className={cn(
                      'rounded-full px-2.5 py-2 text-[15px] font-medium whitespace-nowrap transition-colors xl:px-3',
                      linkTone,
                      current && (solid ? 'bg-petrol-900/6 text-petrol-900' : 'bg-white/15 text-white'),
                    )}
                  >
                    {item.rotulo}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <Link
              href={menu.processoSeletivo.href}
              aria-current={pathname === menu.processoSeletivo.href ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-full px-2.5 py-2 text-[15px] font-medium whitespace-nowrap transition-colors xl:px-3',
                linkTone,
              )}
            >
              <GraduationCap className="size-[18px]" aria-hidden="true" />
              {/* Entre 1024 e 1279px só o ícone: com a assinatura oficial (154px) o texto quebraria a barra */}
              <span className="sr-only xl:not-sr-only">{menu.processoSeletivo.rotulo}</span>
            </Link>
            <SectionLink
              section="diagnostico"
              // Sobre o céu da Home o petróleo tem contraste; sobre a lâmina escura das internas, o botão claro aparece
              className={buttonClass(
                solid || isHome ? 'primary' : 'light',
                'md',
                'h-10 px-4 text-sm whitespace-nowrap',
              )}
            >
              {menu.agendar}
              <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
            </SectionLink>
          </div>

          <button
            ref={toggleRef}
            type="button"
            className={cn(
              'ml-auto inline-flex size-11 items-center justify-center rounded-full lg:hidden',
              solid ? 'text-petrol-900 hover:bg-petrol-900/5' : 'text-white hover:bg-white/12',
            )}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? menu.fechar : menu.abrir}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
          </button>
        </nav>
      </header>
      <AnimatePresence>
        {open ? (
          <motion.div
            id="menu-mobile"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={menu.titulo}
            className="fixed inset-x-0 top-[var(--nav-h)] bottom-0 z-40 overflow-y-auto bg-white lg:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="container-site flex min-h-full flex-col gap-8 py-8">
              <ul className="flex flex-col">
                {navegacao.map((item) => (
                  <li key={item.slug} className="border-b border-line">
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={isCurrent(item.href, pathname) ? 'page' : undefined}
                      className="flex items-center justify-between py-3.5 font-display text-[34px] leading-none uppercase"
                    >
                      {item.rotulo}
                      <ArrowRight className="size-5 text-azul-700" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-3">
                <SectionLink
                  section="diagnostico"
                  onNavigate={close}
                  className={buttonClass('primary', 'lg', 'w-full')}
                >
                  {menu.agendarLongo}
                </SectionLink>
                <a
                  href={linkWhatsapp(site.contato.whatsappNumero, site.mensagensWhatsapp.diagnostico)}
                  className={buttonClass('outline', 'lg', 'w-full')}
                  target="_blank"
                  rel="noreferrer"
                >
                  <WhatsAppGlyph className="size-5" />
                  {menu.whatsapp} {site.contato.whatsappExibicao}
                </a>
              </div>

              <Link
                href={menu.processoSeletivo.href}
                onClick={close}
                className="mt-auto flex items-center gap-3 rounded-2xl bg-sky-50 p-4 text-petrol-900 ring-1 ring-sky-200"
              >
                <GraduationCap className="size-6 text-azul-700" aria-hidden="true" />
                <span className="flex flex-col">
                  <span className="font-semibold">{menu.processoSeletivo.rotulo}</span>
                  <span className="text-sm text-ink-600">{menu.processoSeletivo.apoio}</span>
                </span>
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
