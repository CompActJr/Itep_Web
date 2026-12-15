import { cn } from '@/lib/cn'

/**
 * Mini visualizações dos indicadores. Cada uma desenha o próprio número
 * (anos, projetos, notas, posição) e só anima transform/opacity via transição CSS.
 */

import type { MetricaResolvida } from '@/lib/metricas'

export interface VisualProps {
  readonly active: boolean
  readonly metrica: MetricaResolvida
}

/** Anos de mercado: régua da fundação até hoje, preenchida da esquerda para a direita. */
export function TimelineVisual({ active, metrica }: VisualProps) {
  const { anoInicial, anoFinal } = metrica
  const years = Array.from({ length: Math.max(1, anoFinal - anoInicial + 1) }, (_, index) => anoInicial + index)
  return (
    <div aria-hidden="true" className="flex flex-col gap-1.5">
      <div className="relative h-[clamp(28px,4.6svh,40px)]">
        <div className="absolute inset-x-0 bottom-0 h-1 rounded-full bg-petrol-900/10" />
        <div
          className={cn(
            'bg-brand-gradient absolute inset-x-0 bottom-0 h-1 origin-left rounded-full transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
            active ? 'scale-x-100' : 'scale-x-0',
          )}
        />
        {/* Uma só animação (recorte) revela as marcas da régua: antes eram 19 transições, uma camada cada */}
        <div
          className={cn(
            'absolute inset-x-0 bottom-1 flex items-end justify-between transition-[clip-path] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
            active ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(0_100%_0_0)]',
          )}
        >
          {years.map((year, index) => (
            <span
              key={year}
              className={cn(
                'w-px bg-petrol-900/45',
                index === 0 || index === years.length - 1 ? 'h-5' : index % 5 === 2 ? 'h-3.5' : 'h-2',
              )}
            />
          ))}
        </div>
      </div>
      <div className="font-label flex justify-between text-xs text-ink-500">
        <span>{metrica.legendaInicio}</span>
        <span>{metrica.legendaFim}</span>
      </div>
    </div>
  )
}

/**
 * +220 projetos: um ponto por projeto, acendendo em cinco levas de 44.
 * Cada leva é uma camada só (antes cada ponto tinha a própria transição: centenas de camadas no celular).
 */
export function ProjectsVisual({ active }: Pick<VisualProps, 'active'>) {
  const batches = Array.from({ length: 5 }, (_, batch) => batch)
  const dots = Array.from({ length: 44 }, (_, index) => index)
  return (
    <div aria-hidden="true" className="flex flex-col gap-[2px] md:gap-[3px]">
      {batches.map((batch) => (
        <div
          key={batch}
          className={cn(
            'grid grid-cols-[repeat(22,minmax(0,1fr))] gap-[2px] transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:grid-cols-[repeat(44,minmax(0,1fr))] md:gap-[2px]',
            active ? 'scale-100 opacity-100' : 'scale-[0.97] opacity-15',
          )}
          style={{ transitionDelay: `${batch * 120}ms` }}
        >
          {dots.map((index) => (
            <span key={index} className="aspect-square rounded-full bg-azul-400" />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Satisfação: régua de 0 a 10 preenchida até 9,8. Uma só animação (escala da barra). */
export function SatisfactionVisual({ active, metrica }: VisualProps) {
  // "9,8" -> 98% da régua (nota de 0 a 10)
  const nota = Number.parseFloat(metrica.exibicao.replace(',', '.'))
  const preenchido = Number.isFinite(nota) ? Math.min(100, Math.max(0, nota * 10)) : 100
  const ticks = Array.from({ length: 11 }, (_, index) => index)
  return (
    <div aria-hidden="true" className="flex flex-col gap-1.5">
      <div className="relative h-[clamp(28px,4.6svh,40px)]">
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between">
          {ticks.map((tick) => (
            <span key={tick} className={cn('w-px bg-petrol-900/35', tick % 5 === 0 ? 'h-4' : 'h-2')} />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1.5 rounded-full bg-petrol-900/10" />
        <div
          className={cn(
            'bg-brand-gradient absolute bottom-0 left-0 h-1.5 origin-left rounded-full transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
            active ? 'scale-x-100' : 'scale-x-0',
          )}
          style={{ width: `${preenchido}%` }}
        />
      </div>
      <div className="font-label flex justify-between text-xs text-ink-500">
        <span>{metrica.legendaInicio}</span>
        <span>{metrica.legendaFim}</span>
      </div>
    </div>
  )
}

/**
 * Maior EJ do interior do RS: a rota pontilhada dos posts da ITEP até o pino em Santa Maria.
 * Uma só animação (recorte da esquerda para a direita), como as outras réguas: nada de camada extra no celular.
 */
export function InteriorVisual({ active, metrica }: VisualProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex flex-col gap-1.5 transition-[clip-path] duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
        active ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(0_100%_0_0)]',
      )}
    >
      <svg viewBox="0 0 200 40" className="h-[clamp(28px,4.6svh,40px)] w-full overflow-visible">
        <path
          d="M4 34 C 46 34, 52 8, 96 14 S 150 30, 176 14"
          fill="none"
          stroke="#0C6F9B"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="1 6"
        />
        <path d="M184 2c-6 0-10 4.4-10 9.6C174 18.8 184 28 184 28s10-9.2 10-16.4C194 6.4 190 2 184 2z" fill="#0C3F51" />
        <circle cx="184" cy="11.5" r="3.6" fill="#ffffff" />
      </svg>
      <div className="font-label flex justify-between text-xs text-ink-500">
        <span>{metrica.legendaInicio}</span>
        <span className="font-semibold text-azul-800">{metrica.legendaFim}</span>
      </div>
    </div>
  )
}
