'use client'

import { motion } from 'framer-motion'
import { Arrowhead, grow, INK, Label, Part, rise, VisualFrame, type VisualProps } from './shared'

const SCATTER: readonly (readonly [number, number, boolean])[] = [
  [104, 40, false],
  [262, 48, true],
  [302, 128, false],
  [92, 158, true],
  [56, 98, false],
  [208, 176, false],
]

/** Planejamento Estratégico, Plano de Negócios e Viabilidade: de esforços dispersos a um objetivo validado. */
export function StrategyVisual({ mode, active, descricao }: VisualProps) {
  return (
    <VisualFrame
      mode={mode}
      label={mode === 'antes' ? descricao.antes : descricao.depois}
      antes={
        <>
          {SCATTER.map(([x, y, alert]) => {
            const angle = (Math.atan2(y - 104, x - 180) * 180) / Math.PI
            const color = alert ? INK.alert : INK.mutedDark
            return (
              <g key={`${x}-${y}`}>
                <line
                  x1={180}
                  y1={104}
                  x2={x}
                  y2={y}
                  stroke={color}
                  strokeWidth={1.6}
                  strokeDasharray={alert ? '4 3' : undefined}
                />
                <Arrowhead x={x} y={y} angle={angle} color={color} />
              </g>
            )
          })}
          <circle cx={180} cy={104} r={6} fill={INK.navy} />
          <Label x={180} y={194} anchor="middle" color={INK.mutedDark}>
            cada um para um lado
          </Label>
        </>
      }
      depois={
        <>
          <Part id="mercado" active={active}>
            <motion.g {...rise(0)}>
              <circle cx={66} cy={128} r={28} fill="#ffffff" stroke={INK.navy} strokeWidth={2} />
              <line x1={86} y1={148} x2={102} y2={164} stroke={INK.navy} strokeWidth={4} strokeLinecap="round" />
              <circle cx={56} cy={120} r={6} fill={INK.cyan} />
              <circle cx={74} cy={124} r={5} fill={INK.navy2} />
              <circle cx={62} cy={138} r={4} fill={INK.mutedDark} />
              <Label x={66} y={190} anchor="middle">
                mercado
              </Label>
            </motion.g>
          </Part>
          <Part id="objetivos" active={active}>
            <motion.path
              d="M100 118 C150 112 190 92 220 76 S270 50 300 42"
              fill="none"
              stroke={INK.cyanDark}
              strokeWidth={2}
              strokeDasharray="6 5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            />
            {[
              [156, 108],
              [220, 76],
              [266, 54],
            ].map(([cx, cy], index) => (
              <motion.circle
                key={`${cx}`}
                cx={cx}
                cy={cy}
                r={5}
                fill="#ffffff"
                stroke={INK.cyanDark}
                strokeWidth={2}
                {...rise(index + 2)}
              />
            ))}
            <motion.g {...rise(5)}>
              <line x1={302} y1={18} x2={302} y2={56} stroke={INK.navy} strokeWidth={2} />
              <polygon points="302,18 326,25 302,32" fill={INK.cyan} />
              <Label x={302} y={72} anchor="middle">
                objetivo
              </Label>
              <Label x={156} y={96} anchor="middle" color={INK.cyanDark} size={8.5}>
                metas
              </Label>
            </motion.g>
          </Part>
          <Part id="viabilidade" active={active}>
            <line x1={210} y1={176} x2={330} y2={176} stroke={INK.mutedDark} />
            <motion.rect x={218} y={150} width={22} height={26} rx={2} fill={INK.mutedDark} {...grow(2)} />
            <motion.rect x={266} y={124} width={22} height={52} rx={2} fill={INK.cyan} {...grow(3)} />
            <Label x={229} y={192} anchor="middle" size={8.5}>
              invest.
            </Label>
            <Label x={277} y={192} anchor="middle" size={8.5}>
              retorno
            </Label>
            <motion.g {...rise(6)}>
              <circle cx={318} cy={140} r={11} fill={INK.cyanDark} />
              <path
                d="M312 140 l4 4 l8 -8"
                fill="none"
                stroke="#ffffff"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>
          </Part>
        </>
      }
    />
  )
}
