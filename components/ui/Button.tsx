import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'accent' | 'glass' | 'outline' | 'ghost-dark' | 'light'
export type ButtonSize = 'md' | 'lg'

const BASE =
  'group/btn inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-petrol-900 text-white shadow-[0_10px_30px_-12px_rgb(12_63_81/0.6)] hover:bg-petrol-800',
  accent: 'bg-azul-700 text-white shadow-[0_10px_30px_-12px_rgb(0_116_173/0.7)] hover:bg-azul-800',
  glass: 'bg-white/85 text-petrol-900 ring-1 ring-white hover:bg-white md:bg-white/75 md:backdrop-blur-md',
  outline: 'bg-white text-petrol-900 ring-1 ring-line hover:ring-petrol-900',
  'ghost-dark': 'bg-white/5 text-white ring-1 ring-white/25 hover:bg-white/10 hover:ring-white/50',
  light: 'bg-white text-petrol-900 hover:bg-sky-100',
}

const SIZES: Record<ButtonSize, string> = {
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-[clamp(46px,7svh,54px)] px-6 text-[15px] sm:text-base',
}

interface StyleProps {
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
  readonly className?: string
  readonly children: ReactNode
}

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className)
}

type AnchorProps = StyleProps & Omit<ComponentPropsWithoutRef<'a'>, 'className' | 'children'>

/** Link nativo (âncoras, WhatsApp, e-mail). */
export function ButtonAnchor({ variant, size, className, children, ...rest }: AnchorProps) {
  return (
    <a className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </a>
  )
}

type RouterLinkProps = StyleProps & { readonly href: string }

/** Link interno (next/link): páginas do site e âncoras da Home ("/#diagnostico"). */
export function ButtonLink({ variant, size, className, children, href }: RouterLinkProps) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)}>
      {children}
    </Link>
  )
}

type NativeButtonProps = StyleProps & Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'>

export function Button({ variant, size, className, children, type = 'button', ...rest }: NativeButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </button>
  )
}
