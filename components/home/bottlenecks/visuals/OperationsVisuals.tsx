'use client'

import { motion } from 'framer-motion'
import { Arrowhead, grow, INK, Label, Part, rise, VisualFrame, type VisualProps } from './shared'

interface NodeProps {
  readonly x: number
  readonly y: number
  readonly label: string
  readonly w?: number
  readonly tone?: 'muted' | 'solid' | 'alert'
}

function FlowNode({ x, y, label, w = 60, tone = 'solid' }: NodeProps) {
  const stroke = tone === 'alert' ? INK.alert : tone === 'muted' ? INK.muted : INK.navy
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={30}
        rx={8}
        fill="#ffffff"
        stroke={stroke}
        strokeWidth={1.5}
        strokeDasharray={tone === 'alert' ? '4 3' : undefined}
      />
      <Label x={x + w / 2} y={y + 19} anchor="middle" color={tone === 'muted' ? INK.mutedDark : INK.navy}>
        {label}
      </Label>
    </g>
  )
}

/** Melhoria de Processos: do fluxo com retrabalho e fila ao processo redesenhado com donos e indicadores. */
export function ProcessVisual({ mode, active, descricao }: VisualProps) {
  return (
    <VisualFrame
      mode={mode}
      label={mode === 'antes' ? descricao.antes : descricao.depois}
      antes={
        <>
          <FlowNode x={20} y={36} label="pedido" tone="muted" />
          <FlowNode x={118} y={100} label="análise" tone="muted" />
          <FlowNode x={222} y={36} label="aprova" tone="muted" />
          <FlowNode x={280} y={136} label="entrega" w={62} tone="muted" />
          <FlowNode x={26} y={140} label="sem dono" w={66} tone="alert" />
          <path d="M50 66 L56 136" fill="none" stroke={INK.muted} strokeWidth={1.5} />
          <path d="M92 152 L116 122" fill="none" stroke={INK.muted} strokeWidth={1.5} />
          <path d="M178 108 C200 90 212 72 220 62" fill="none" stroke={INK.muted} strokeWidth={1.5} />
          <path
            d="M232 68 C214 120 196 128 180 124"
            fill="none"
            stroke={INK.alert}
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
          <Arrowhead x={180} y={124} angle={175} color={INK.alert} />
          <Label x={218} y={122} color={INK.alert}>
            retrabalho
          </Label>
          <path d="M268 66 L300 134" fill="none" stroke={INK.muted} strokeWidth={1.5} />
          {[0, 1, 2, 3].map((index) => (
            <rect
              key={index}
              x={194 + index * 0}
              y={14 + index * 8}
              width={18}
              height={6}
              rx={1.5}
              fill={INK.alert}
              opacity={0.35 + index * 0.15}
            />
          ))}
          <Label x={190} y={60} anchor="end" color={INK.alert}>
            fila
          </Label>
        </>
      }
      depois={
        <>
          <Part id="mapeamento" active={active}>
            <motion.g {...rise(0)}>
              <rect x={20} y={16} width={86} height={50} rx={6} fill="#ffffff" stroke={INK.mutedDark} strokeWidth={1} />
              <path d="M30 28 L48 50 L66 30 L60 56 M74 26 L94 52" fill="none" stroke={INK.muted} strokeWidth={1.2} />
              <circle cx={48} cy={50} r={3} fill={INK.muted} />
              <circle cx={66} cy={30} r={3} fill={INK.muted} />
              <Label x={20} y={80} color={INK.mutedDark}>
                mapa atual
              </Label>
              <path
                d="M110 40 C140 40 150 70 150 104"
                fill="none"
                stroke={INK.mutedDark}
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            </motion.g>
          </Part>
          <Part id="redesenho" active={active}>
            {[
              { x: 20, label: 'pedido' },
              { x: 104, label: 'análise' },
              { x: 188, label: 'aprova' },
              { x: 272, label: 'entrega' },
            ].map((node, index) => (
              <motion.g key={node.label} {...rise(index + 1)}>
                <FlowNode x={node.x} y={112} label={node.label} w={64} />
                <circle cx={node.x + 64} cy={112} r={7} fill={INK.cyan} stroke="#ffffff" strokeWidth={2} />
                <circle cx={node.x + 64} cy={110} r={2} fill="#ffffff" />
                <path d={`M${node.x + 60.5} ${116} a3.5 3 0 0 1 7 0`} fill="#ffffff" />
                {index < 3 ? (
                  <>
                    <line x1={node.x + 66} y1={127} x2={node.x + 80} y2={127} stroke={INK.navy} strokeWidth={1.5} />
                    <Arrowhead x={node.x + 80} y={127} angle={0} color={INK.navy} />
                  </>
                ) : null}
              </motion.g>
            ))}
            <Label x={180} y={170} anchor="middle" color={INK.navy}>
              4 etapas, um responsável em cada
            </Label>
          </Part>
          <Part id="indicadores" active={active}>
            <motion.g {...rise(5)}>
              {[
                { x: 172, label: 'lead time', node: 220 },
                { x: 262, label: 'retrabalho', node: 304 },
              ].map((chip) => (
                <g key={chip.label}>
                  <rect x={chip.x} y={30} width={84} height={26} rx={13} fill={INK.cyanSoft} />
                  <path
                    d={`M${chip.x + 12} ${48} a7 7 0 0 1 14 0`}
                    fill="none"
                    stroke={INK.cyanDark}
                    strokeWidth={1.8}
                  />
                  <line
                    x1={chip.x + 19}
                    y1={48}
                    x2={chip.x + 23}
                    y2={42}
                    stroke={INK.cyanDark}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                  />
                  <Label x={chip.x + 31} y={47} color={INK.cyanDark}>
                    {chip.label}
                  </Label>
                  <line x1={chip.node} y1={56} x2={chip.node} y2={110} stroke={INK.cyanDark} strokeDasharray="2 3" />
                </g>
              ))}
            </motion.g>
          </Part>
        </>
      }
    />
  )
}

/** Gestão de Estoques + Previsão de Demanda: de rupturas e excessos à faixa controlada e prevista. */
export function StockVisual({ mode, active, descricao }: VisualProps) {
  const base = 170
  return (
    <VisualFrame
      mode={mode}
      label={mode === 'antes' ? descricao.antes : descricao.depois}
      antes={
        <>
          <line x1={24} y1={base} x2={336} y2={base} stroke={INK.mutedDark} />
          <rect x={24} y={14} width={312} height={26} fill={INK.alert} opacity={0.07} />
          <polyline
            points="28,64 70,150 72,44 120,170 140,170 142,74 200,122 202,20 260,112 300,170 318,170 320,84 336,104"
            fill="none"
            stroke={INK.mutedDark}
            strokeWidth={1.8}
          />
          <line x1={120} y1={base} x2={140} y2={base} stroke={INK.alert} strokeWidth={4} strokeLinecap="round" />
          <line x1={300} y1={base} x2={318} y2={base} stroke={INK.alert} strokeWidth={4} strokeLinecap="round" />
          <Label x={130} y={188} anchor="middle" color={INK.alert}>
            ruptura
          </Label>
          <Label x={309} y={188} anchor="middle" color={INK.alert}>
            ruptura
          </Label>
          <Label x={212} y={24} color={INK.alert}>
            excesso
          </Label>
        </>
      }
      depois={
        <>
          <line x1={60} y1={base} x2={336} y2={base} stroke={INK.mutedDark} />
          <Part id="pedido" active={active}>
            <motion.g {...rise(0)}>
              <rect x={60} y={78} width={276} height={72} fill={INK.cyanSoft} opacity={0.35} />
              <line x1={60} y1={78} x2={336} y2={78} stroke={INK.mutedDark} strokeDasharray="4 4" />
              <line x1={60} y1={150} x2={336} y2={150} stroke={INK.mutedDark} strokeDasharray="4 4" />
              <line x1={60} y1={128} x2={262} y2={128} stroke={INK.cyanDark} strokeWidth={1.2} strokeDasharray="6 3" />
              <Label x={54} y={81} anchor="end" color={INK.mutedDark}>
                máx
              </Label>
              <Label x={54} y={131} anchor="end" color={INK.cyanDark}>
                pedido
              </Label>
              <Label x={54} y={153} anchor="end" color={INK.mutedDark}>
                mín
              </Label>
              {[101, 151, 201, 251].map((cx) => (
                <circle key={cx} cx={cx} cy={128} r={3.5} fill={INK.cyan} stroke="#ffffff" strokeWidth={1.5} />
              ))}
            </motion.g>
          </Part>
          <motion.polyline
            points="62,78 110,140 112,78 160,140 162,78 210,140 212,78 260,140 262,78"
            fill="none"
            stroke={INK.navy}
            strokeWidth={2}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1, opacity: active && active !== 'pedido' ? 0.25 : 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />
          <Part id="demanda" active={active}>
            <motion.g {...rise(3)}>
              <polygon points="262,78 336,66 336,118" fill={INK.cyan} opacity={0.14} />
              <polyline
                points="262,78 310,140 312,80 336,104"
                fill="none"
                stroke={INK.cyanDark}
                strokeWidth={2}
                strokeDasharray="5 4"
              />
              <Label x={300} y={188} anchor="middle" color={INK.cyanDark}>
                previsão
              </Label>
            </motion.g>
          </Part>
          <Part id="abc" active={active}>
            {[
              { x: 282, h: 30, l: 'A' },
              { x: 302, h: 18, l: 'B' },
              { x: 322, h: 9, l: 'C' },
            ].map((bar, index) => (
              <g key={bar.l}>
                <motion.rect
                  x={bar.x}
                  y={50 - bar.h}
                  width={12}
                  height={bar.h}
                  rx={2}
                  fill={index === 0 ? INK.navy : INK.navy2}
                  opacity={1 - index * 0.25}
                  {...grow(index + 2)}
                />
                <Label x={bar.x + 6} y={62} anchor="middle" size={8.5}>
                  {bar.l}
                </Label>
              </g>
            ))}
          </Part>
        </>
      }
    />
  )
}

interface StationProps {
  readonly x: number
  readonly y: number
  readonly label: string
  readonly muted?: boolean
}

function Station({ x, y, label, muted = false }: StationProps) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={40}
        height={30}
        rx={4}
        fill={muted ? '#ffffff' : INK.navy}
        stroke={muted ? INK.muted : INK.navy}
        strokeWidth={1.5}
      />
      <Label x={x + 20} y={y + 19} anchor="middle" color={muted ? INK.mutedDark : '#ffffff'} size={10}>
        {label}
      </Label>
    </g>
  )
}

/** Otimização de Layout: de postos espalhados com caminhos cruzados ao arranjo que segue o fluxo. */
export function LayoutVisual({ mode, active, descricao }: VisualProps) {
  const walls = 'M24 24 H150 M176 24 H336 V176 H210 M184 176 H24 V24'
  return (
    <VisualFrame
      mode={mode}
      label={mode === 'antes' ? descricao.antes : descricao.depois}
      antes={
        <>
          <path d={walls} fill="none" stroke={INK.mutedDark} strokeWidth={2} />
          <polyline
            points="296,143 60,55 80,143 282,55 180,101"
            fill="none"
            stroke={INK.alert}
            strokeWidth={1.6}
            strokeDasharray="5 4"
          />
          <Station x={276} y={128} label="R" muted />
          <Station x={40} y={40} label="1" muted />
          <Station x={60} y={128} label="2" muted />
          <Station x={262} y={40} label="3" muted />
          <Station x={160} y={86} label="E" muted />
          <Label x={180} y={194} anchor="middle" color={INK.alert}>
            deslocamentos cruzados
          </Label>
        </>
      }
      depois={
        <>
          <path d={walls} fill="none" stroke={INK.navy} strokeWidth={2} />
          <Part id="planta" active={active}>
            <motion.g {...rise(0)} stroke={INK.mutedDark} strokeWidth={1}>
              <line x1={24} y1={12} x2={336} y2={12} />
              <line x1={24} y1={8} x2={24} y2={16} />
              <line x1={336} y1={8} x2={336} y2={16} />
              <line x1={12} y1={24} x2={12} y2={176} />
              <line x1={8} y1={24} x2={16} y2={24} />
              <line x1={8} y1={176} x2={16} y2={176} />
            </motion.g>
            <Label x={180} y={194} anchor="middle" color={INK.mutedDark}>
              planta da proposta
            </Label>
          </Part>
          <Part id="arranjo" active={active}>
            {['R', '1', '2', '3', 'E'].map((label, index) => (
              <motion.g key={label} {...rise(index + 1)}>
                <Station x={42 + index * 60} y={76} label={label} />
              </motion.g>
            ))}
            <motion.g {...rise(6)}>
              <rect
                x={42}
                y={130}
                width={100}
                height={26}
                rx={3}
                fill="none"
                stroke={INK.muted}
                strokeDasharray="3 3"
              />
              <Label x={92} y={147} anchor="middle" color={INK.mutedDark}>
                estoque
              </Label>
              <rect
                x={222}
                y={130}
                width={100}
                height={26}
                rx={3}
                fill="none"
                stroke={INK.muted}
                strokeDasharray="3 3"
              />
              <Label x={272} y={147} anchor="middle" color={INK.mutedDark}>
                expedição
              </Label>
            </motion.g>
          </Part>
          <Part id="fluxo" active={active}>
            <motion.line
              x1={62}
              y1={62}
              x2={300}
              y2={62}
              stroke={INK.cyan}
              strokeWidth={3}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.35, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            />
            <Arrowhead x={302} y={62} angle={0} color={INK.cyan} />
            <Label x={62} y={52} color={INK.cyanDark}>
              fluxo único
            </Label>
          </Part>
        </>
      }
    />
  )
}
