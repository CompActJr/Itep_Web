'use client'

import { motion } from 'framer-motion'
import { grow, INK, Label, Part, rise, VisualFrame, type VisualProps } from './shared'

/** Falas do post "Achismo não é estratégia" do @itepjr. */
const GUESSES: readonly (readonly [number, number, string])[] = [
  [62, 44, '"Parece que..."'],
  [236, 70, '"Provavelmente..."'],
  [120, 150, '"Eu acho que..."'],
]

/** Planilha manual: células soltas, algumas com erro. */
const CELLS: readonly (readonly [number, number, boolean])[] = [
  [250, 120, false],
  [282, 120, true],
  [314, 120, false],
  [250, 138, false],
  [282, 138, false],
  [314, 138, true],
  [250, 156, true],
  [282, 156, false],
  [314, 156, false],
]

const LINE = 'M138 150 L170 136 L200 142 L232 118 L262 124 L294 96 L330 88'

/** KPIs, dashboards e implementação de sistemas: do achismo ao painel. */
export function DataVisual({ mode, active, descricao }: VisualProps) {
  return (
    <VisualFrame
      mode={mode}
      label={mode === 'antes' ? descricao.antes : descricao.depois}
      antes={
        <>
          {GUESSES.map(([x, y, text], index) => (
            <g key={text} transform={`translate(${x} ${y})`}>
              <rect
                x={-54}
                y={-15}
                width={108}
                height={26}
                rx={13}
                fill={index === 1 ? '#ffffff' : INK.cyanSoft}
                stroke={INK.line}
              />
              <polygon
                points={index === 1 ? '-6,11 6,11 -10,20' : '-6,11 6,11 8,20'}
                fill={index === 1 ? '#ffffff' : INK.cyanSoft}
              />
              <Label x={0} y={2} anchor="middle" color={INK.navy} size={10}>
                {text}
              </Label>
            </g>
          ))}
          {CELLS.map(([x, y, error]) => (
            <g key={`${x}-${y}`}>
              <rect
                x={x}
                y={y}
                width={30}
                height={16}
                fill="#ffffff"
                stroke={error ? INK.alert : INK.line}
                strokeWidth={error ? 1.4 : 1}
              />
              {error ? (
                <Label x={x + 15} y={y + 12} anchor="middle" color={INK.alert} size={9}>
                  #REF!
                </Label>
              ) : (
                <line x1={x + 6} y1={y + 8} x2={x + 22} y2={y + 8} stroke={INK.muted} strokeWidth={2} />
              )}
            </g>
          ))}
          <Label x={282} y={194} anchor="middle" color={INK.mutedDark}>
            planilhas soltas
          </Label>
        </>
      }
      depois={
        <>
          <Part id="kpis" active={active}>
            {[0, 1, 2].map((index) => {
              const x = 20 + index * 110
              const values = ['meta 92%', 'margem 18%', 'prazo 4d']
              return (
                <motion.g key={index} {...rise(index)}>
                  <rect x={x} y={14} width={100} height={46} rx={10} fill="#ffffff" stroke={INK.line} />
                  <rect x={x + 10} y={24} width={26} height={4} rx={2} fill={INK.muted} />
                  <Label x={x + 10} y={48} color={INK.navy} size={11}>
                    {values[index]}
                  </Label>
                  <circle cx={x + 86} cy={26} r={5} fill={index === 2 ? INK.cyanDark : INK.cyan} />
                </motion.g>
              )
            })}
          </Part>
          <Part id="painel" active={active}>
            <rect x={20} y={70} width={320} height={112} rx={12} fill="#ffffff" stroke={INK.line} />
            {[0, 1, 2, 3].map((index) => (
              <motion.rect
                key={index}
                x={36 + index * 22}
                y={170 - (18 + index * 14)}
                width={14}
                height={18 + index * 14}
                rx={2}
                fill={index === 3 ? INK.cyanDark : INK.cyan}
                {...grow(index + 2)}
              />
            ))}
            <line x1={130} y1={170} x2={330} y2={170} stroke={INK.line} />
            <motion.path
              d={LINE}
              fill="none"
              stroke={INK.cyanDark}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.25, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.circle cx={330} cy={88} r={4.5} fill={INK.cyanDark} {...rise(6)} />
            <Label x={36} y={86} color={INK.mutedDark} size={8.5}>
              painel gerencial
            </Label>
          </Part>
          <Part id="sistema" active={active}>
            <motion.g {...rise(7)}>
              <rect x={232} y={184} width={108} height={14} rx={7} fill={INK.navy} />
              <circle cx={243} cy={191} r={3} fill={INK.cyan} />
              <text x={252} y={194.5} fontSize={8.5} fill="#ffffff" className="font-label">
                sistema integrado
              </text>
            </motion.g>
          </Part>
        </>
      }
    />
  )
}
