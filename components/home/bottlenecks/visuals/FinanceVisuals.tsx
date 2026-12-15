'use client'

import { motion } from 'framer-motion'
import { Arrowhead, grow, INK, Label, Part, rise, VisualFrame, type VisualProps } from './shared'

const BASE_Y = 172

/** Formação do Preço de Venda: do preço no feeling ao preço composto por custo real e margem. */
export function PriceVisual({ mode, active, descricao }: VisualProps) {
  return (
    <VisualFrame
      mode={mode}
      label={mode === 'antes' ? descricao.antes : descricao.depois}
      antes={
        <>
          <line x1={30} y1={BASE_Y} x2={330} y2={BASE_Y} stroke={INK.line} strokeWidth={1.5} />
          <rect
            x={70}
            y={48}
            width={72}
            height={124}
            rx={4}
            fill="none"
            stroke={INK.muted}
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />
          <text
            x={106}
            y={124}
            fontSize={38}
            textAnchor="middle"
            fill={INK.alert}
            className="font-display"
            fontWeight={700}
          >
            ?
          </text>
          <Label x={106} y={190} anchor="middle" color={INK.mutedDark}>
            seu preço
          </Label>
          {[90, 112, 76].map((height, index) => (
            <rect
              key={height}
              x={214 + index * 34}
              y={BASE_Y - height}
              width={24}
              height={height}
              rx={3}
              fill={INK.muted}
              opacity={0.45}
            />
          ))}
          <Label x={260} y={190} anchor="middle" color={INK.mutedDark}>
            concorrência
          </Label>
          <path
            d="M206 92 C186 66 170 66 152 80"
            fill="none"
            stroke={INK.alert}
            strokeWidth={1.5}
            strokeDasharray="3 3"
          />
          <Arrowhead x={152} y={80} angle={150} color={INK.alert} />
          <Label x={160} y={58} color={INK.alert}>
            copiado
          </Label>
        </>
      }
      depois={
        <>
          <line x1={30} y1={BASE_Y} x2={330} y2={BASE_Y} stroke={INK.line} strokeWidth={1.5} />
          <Part id="custeio" active={active}>
            <motion.rect x={70} y={122} width={72} height={50} fill={INK.navy} {...grow(0)} />
            <motion.rect x={70} y={94} width={72} height={28} fill={INK.navy2} {...grow(1)} />
            <motion.g {...rise(2)}>
              <line x1={146} y1={147} x2={162} y2={147} stroke={INK.navy} />
              <Label x={166} y={150}>
                custo variável
              </Label>
              <line x1={146} y1={108} x2={162} y2={108} stroke={INK.navy} />
              <Label x={166} y={111}>
                custo fixo rateado
              </Label>
            </motion.g>
          </Part>
          <Part id="impostos" active={active}>
            <motion.rect x={70} y={76} width={72} height={18} fill={INK.mutedDark} {...grow(2)} />
            <motion.g {...rise(3)}>
              <line x1={146} y1={85} x2={162} y2={85} stroke={INK.mutedDark} />
              <Label x={166} y={88} color={INK.mutedDark}>
                impostos
              </Label>
            </motion.g>
          </Part>
          <Part id="margem" active={active}>
            <motion.rect x={70} y={48} width={72} height={28} rx={2} fill={INK.cyan} {...grow(3)} />
            <motion.g {...rise(4)}>
              <line x1={146} y1={62} x2={162} y2={62} stroke={INK.cyanDark} />
              <Label x={166} y={65} color={INK.cyanDark}>
                margem
              </Label>
            </motion.g>
          </Part>
          <Label x={106} y={190} anchor="middle">
            preço calculado
          </Label>
          <Part id="metas" active={active}>
            <motion.g {...rise(5)}>
              <Label x={244} y={26}>
                meta de vendas
              </Label>
              <line x1={244} y1={40} x2={330} y2={40} stroke={INK.line} strokeWidth={6} strokeLinecap="round" />
              <motion.line
                x1={244}
                y1={40}
                x2={316}
                y2={40}
                stroke={INK.cyan}
                strokeWidth={6}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              />
              <line x1={282} y1={32} x2={282} y2={48} stroke={INK.navy} strokeWidth={1.5} />
              <Label x={282} y={62} anchor="middle" size={8.5}>
                equilíbrio
              </Label>
              <line x1={330} y1={22} x2={330} y2={48} stroke={INK.navy} strokeWidth={1.5} />
              <polygon points="330,22 344,27 330,32" fill={INK.navy} />
            </motion.g>
          </Part>
        </>
      }
    />
  )
}

const AXIS_Y = 110

/** Estruturação e Planejamento Financeiro: do caixa sem previsão ao fluxo controlado e projetado. */
export function CashVisual({ mode, active, descricao }: VisualProps) {
  const chaoticIn = [30, 12, 44, 8, 26, 50, 10, 34, 6, 20]
  const chaoticOut = [22, 40, 18, 46, 30, 14, 52, 20, 44, 16]
  const steadyIn = [34, 38, 36, 40, 42, 38, 44, 46]
  const steadyOut = [26, 30, 28, 30, 32, 28, 30, 32]

  return (
    <VisualFrame
      mode={mode}
      label={mode === 'antes' ? descricao.antes : descricao.depois}
      antes={
        <>
          <line x1={24} y1={AXIS_Y} x2={246} y2={AXIS_Y} stroke={INK.mutedDark} strokeWidth={1} />
          {chaoticIn.map((height, index) => (
            <rect
              key={`in-${index}`}
              x={30 + index * 22}
              y={AXIS_Y - height}
              width={12}
              height={height}
              fill={INK.muted}
              opacity={0.7}
            />
          ))}
          {chaoticOut.map((height, index) => (
            <rect
              key={`out-${index}`}
              x={30 + index * 22}
              y={AXIS_Y}
              width={12}
              height={height}
              fill={INK.mutedDark}
              opacity={0.45}
            />
          ))}
          <polyline
            points="36,92 58,104 80,86 102,118 124,112 146,90 168,126 190,112 212,134 234,124"
            fill="none"
            stroke={INK.navy}
            strokeWidth={1.5}
            opacity={0.55}
          />
          {[
            [102, 118],
            [168, 126],
            [212, 134],
          ].map(([cx, cy]) => (
            <circle key={`${cx}`} cx={cx} cy={cy} r={4} fill={INK.alert} />
          ))}
          <Label x={24} y={22} color={INK.alert}>
            saldo no vermelho
          </Label>
          <rect
            x={256}
            y={24}
            width={80}
            height={152}
            rx={8}
            fill="#ffffff"
            opacity={0.75}
            stroke={INK.muted}
            strokeDasharray="4 4"
          />
          <text
            x={296}
            y={112}
            fontSize={30}
            textAnchor="middle"
            fill={INK.alert}
            className="font-display"
            fontWeight={700}
          >
            ?
          </text>
          <Label x={296} y={192} anchor="middle" color={INK.mutedDark}>
            sem previsão
          </Label>
        </>
      }
      depois={
        <>
          <line x1={24} y1={AXIS_Y} x2={336} y2={AXIS_Y} stroke={INK.mutedDark} strokeWidth={1} />
          <Part id="controle" active={active}>
            {steadyIn.map((height, index) => (
              <motion.rect
                key={`in-${index}`}
                x={30 + index * 26}
                y={AXIS_Y - height}
                width={14}
                height={height}
                rx={2}
                fill={INK.cyan}
                {...grow(index)}
              />
            ))}
            <motion.polyline
              points="37,96 63,92 89,88 115,82 141,76 167,72 193,64 219,58"
              fill="none"
              stroke={INK.navy}
              strokeWidth={2}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.25, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            />
            <rect x={24} y={14} width={8} height={8} rx={2} fill={INK.cyan} />
            <Label x={36} y={21}>
              entradas
            </Label>
          </Part>
          <Part id="estrutura" active={active}>
            {steadyOut.map((height, index) => (
              <motion.g key={`out-${index}`} {...rise(index)}>
                <rect x={30 + index * 26} y={AXIS_Y} width={14} height={height * 0.6} fill={INK.navy} />
                <rect
                  x={30 + index * 26}
                  y={AXIS_Y + height * 0.6}
                  width={14}
                  height={height * 0.4}
                  fill={INK.mutedDark}
                />
              </motion.g>
            ))}
            <rect x={92} y={14} width={8} height={8} rx={2} fill={INK.navy} />
            <Label x={104} y={21}>
              saídas por categoria
            </Label>
          </Part>
          <Part id="projecao" active={active}>
            <motion.g {...rise(6)}>
              <rect x={236} y={20} width={100} height={152} rx={8} fill={INK.cyanSoft} opacity={0.4} />
              <polygon points="219,58 334,22 334,58" fill={INK.cyan} opacity={0.16} />
              <polyline
                points="219,58 250,52 280,46 310,40 334,36"
                fill="none"
                stroke={INK.cyanDark}
                strokeWidth={2}
                strokeDasharray="5 4"
              />
              <Label x={286} y={150} anchor="middle" color={INK.cyanDark}>
                próximos
              </Label>
              <Label x={286} y={162} anchor="middle" color={INK.cyanDark}>
                meses
              </Label>
            </motion.g>
          </Part>
        </>
      }
    />
  )
}
