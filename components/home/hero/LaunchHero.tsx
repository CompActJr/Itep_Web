'use client'

import {
  motion,
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { type Ref, type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ItepMark } from '@/components/brand/ItepMark'
import { ButtonAnchor } from '@/components/ui/Button'
import type { Home } from '@/lib/content/schemas'
import { useIdleReady } from '@/lib/idle'
import { clamp01 } from '@/lib/math'
import { rotaSecao } from '@/lib/rotas'
import { COARSE_POINTER_QUERY, COMPACT_QUERY, useMediaQuery } from '@/lib/useMediaQuery'
import { useHydrated } from '@/lib/useHydrated'
import { ProofSection, type ProvaDados, type StageReveal } from '../proof/ProofSection'
import { type HeroFrame, type HeroLayout, type HeroMeasure, heroFrame, REVEAL_AT, toAnimation } from './heroTimeline'
import { LaunchPlume } from './LaunchPlume'
import { createScrollTrack, SAMPLES, sampleKeyframes, type ScrollTrack, supportsScrollDriven } from './scrollDriven'
import { SkyArt } from './SkyArt'

/**
 * Hero com decolagem guiada pelo scroll nativo (sem scroll-jacking).
 * A coreografia está em `heroTimeline.ts`; aqui só se escolhe o layout e o motor:
 *
 * - Layout `stage` (desktop e tablet): os indicadores surgem dentro do palco fixo e ficam
 *   parados um trecho (pausa) antes do Hero soltar.
 * - Layout `compact` (celular em pé ou deitado): trilho mais curto, só decolagem e cortina;
 *   os indicadores vêm logo depois, no fluxo normal da página, sem pressa e sem corte.
 * - Motor `scroll` (telas de toque com Scroll-driven Animations): roda no compositor.
 * - Motor `motion` (demais casos): Framer Motion; com mouse, uma mola suaviza a roda do mouse.
 */
/** Textos do Hero (content/home.json) e o rótulo do atalho de rolagem (content/site.json). */
export interface HeroTextos extends Readonly<Home['hero']> {
  readonly rolarProxima: string
}

interface LaunchHeroProps {
  readonly textos: HeroTextos
  readonly prova: ProvaDados
}

/*
 * No servidor e na hidratação o Hero sai no motor padrão (Framer Motion, layout de palco); logo depois da
 * hidratação ele troca para o motor e o layout do aparelho. Assim o HTML do servidor e o primeiro render do
 * cliente são iguais (sem erro de hidratação) e o título já chega pronto no HTML.
 */
export function LaunchHero({ textos, prova }: LaunchHeroProps) {
  const hydrated = useHydrated()
  const reduceMotion = useReducedMotion()
  const compact = useMediaQuery(COMPACT_QUERY)
  const coarse = useMediaQuery(COARSE_POINTER_QUERY)
  const [scrollDriven] = useState(supportsScrollDriven)
  // Os indicadores só aparecem depois de ~1 tela de rolagem: montam no primeiro intervalo livre, fora da tarefa inicial
  const proofReady = useIdleReady()

  if (hydrated && reduceMotion) return <StaticHero textos={textos} prova={prova} />

  const layout: HeroLayout = compact ? 'compact' : 'stage'
  return (
    <>
      {hydrated && coarse && scrollDriven ? (
        <ScrollDrivenHero
          key={`scroll-${layout}`}
          layout={layout}
          proofReady={proofReady}
          textos={textos}
          prova={prova}
        />
      ) : (
        <MotionHero
          key={`motion-${layout}-${coarse ? 'touch' : 'mouse'}`}
          layout={layout}
          smooth={!coarse}
          proofReady={proofReady}
          textos={textos}
          prova={prova}
        />
      )}
    </>
  )
}

/** Mede a base do foguete e a altura do palco; a coreografia depende das duas. */
function useHeroMeasure(rocketRef: RefObject<HTMLDivElement | null>, onMeasure: (measure: HeroMeasure) => void) {
  const callback = useRef(onMeasure)
  // A medida sempre chama a versão mais recente do callback (atualizada antes do efeito que mede)
  useLayoutEffect(() => {
    callback.current = onMeasure
  })

  useLayoutEffect(() => {
    const rocket = rocketRef.current
    if (!rocket) return
    const measure = () =>
      callback.current({
        tail: Math.max(1, rocket.offsetTop + rocket.offsetHeight),
        stage: Math.max(1, rocket.parentElement?.clientHeight ?? window.innerHeight),
      })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(rocket)
    if (rocket.parentElement) observer.observe(rocket.parentElement)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [rocketRef])
}

/** Rola até o trecho em que tudo já foi revelado (palco) ou até os indicadores (celular). */
function scrollPastLaunch(track: HTMLElement | null, layout: HeroLayout) {
  if (!track) return
  // Celular: fim do trilho, com os números já inteiros na tela. Palco: o trecho de pausa, com tudo revelado.
  const share = layout === 'compact' ? 1 : 0.86
  window.scrollTo({ top: track.offsetTop + (track.offsetHeight - window.innerHeight) * share, behavior: 'smooth' })
}

type FrameValues = { readonly [K in keyof HeroFrame]: MotionValue<number> }

/** Motor Framer Motion: lê a rolagem na thread principal. */
interface EngineProps {
  readonly layout: HeroLayout
  /** Monta os indicadores do palco só depois do primeiro intervalo livre. */
  readonly proofReady: boolean
  readonly textos: HeroTextos
  readonly prova: ProvaDados
}

function MotionHero({ layout, smooth, proofReady, textos, prova }: EngineProps & { readonly smooth: boolean }) {
  const trackRef = useRef<HTMLElement>(null)
  const rocketRef = useRef<HTMLDivElement>(null)
  const tail = useMotionValue(1)
  const stage = useMotionValue(1)
  const [copyHidden, setCopyHidden] = useState(false)
  const [revealed, setRevealed] = useState(false)

  useHeroMeasure(rocketRef, (measure) => {
    tail.set(measure.tail)
    stage.set(measure.stage)
  })

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] })
  // A mola só ajuda na roda do mouse (passos de 100px). No toque a rolagem já é contínua e a mola só atrasaria o dedo.
  const spring = useSpring(scrollYProgress, { stiffness: 150, damping: 30, mass: 0.45, restDelta: 0.0001 })
  const progress = smooth ? spring : scrollYProgress
  const v = useTransform(progress, (value) => toAnimation(value, layout))
  const frame = useTransform([v, tail, stage], ([value = 0, t = 1, s = 1]: number[]) =>
    heroFrame(value, { tail: t, stage: s }),
  )
  const values = useFrameValues(frame)

  useMotionValueEvent(values.copyOpacity, 'change', (value) => setCopyHidden(value < 0.05))
  useMotionValueEvent(v, 'change', (value) => {
    if (value > REVEAL_AT[layout]) setRevealed(true)
  })

  const reveal = proofReady ? { active: revealed, layout, source: v } : undefined
  return (
    <>
      <HeroScene
        layout={layout}
        engine="motion"
        trackRef={trackRef}
        rocketRef={rocketRef}
        values={values}
        copyHidden={copyHidden}
        onSkip={() => scrollPastLaunch(trackRef.current, layout)}
        proof={layout === 'stage' ? reveal : undefined}
        textos={textos}
        prova={prova}
      />
      {layout === 'compact' && reveal ? <ProofSection dados={prova} variant="overlap" stage={reveal} /> : null}
    </>
  )
}

function useFrameValues(frame: MotionValue<HeroFrame>): FrameValues {
  return {
    ignition: useTransform(frame, (f) => f.ignition),
    rocketY: useTransform(frame, (f) => f.rocketY),
    rocketScaleX: useTransform(frame, (f) => f.rocketScaleX),
    rocketScaleY: useTransform(frame, (f) => f.rocketScaleY),
    exhaustScale: useTransform(frame, (f) => f.exhaustScale),
    exhaustOpacity: useTransform(frame, (f) => f.exhaustOpacity),
    trailUp: useTransform(frame, (f) => f.trailUp),
    trailDown: useTransform(frame, (f) => f.trailDown),
    trailOpacity: useTransform(frame, (f) => f.trailOpacity),
    plumeWidth: useTransform(frame, (f) => f.plumeWidth),
    plumeHeight: useTransform(frame, (f) => f.plumeHeight),
    plumeVisible: useTransform(frame, (f) => f.plumeVisible),
    wordmarkOpacity: useTransform(frame, (f) => f.wordmarkOpacity),
    copyOpacity: useTransform(frame, (f) => f.copyOpacity),
    copyY: useTransform(frame, (f) => f.copyY),
    cueOpacity: useTransform(frame, (f) => f.cueOpacity),
  }
}

interface SceneRefs {
  readonly rocket: RefObject<HTMLDivElement | null>
  readonly core: RefObject<SVGPolygonElement | null>
  readonly exhaust: RefObject<HTMLDivElement | null>
  readonly contrail: RefObject<HTMLDivElement | null>
  readonly up: RefObject<HTMLDivElement | null>
  readonly down: RefObject<HTMLDivElement | null>
  readonly plume: RefObject<HTMLDivElement | null>
  readonly wordmark: RefObject<HTMLDivElement | null>
  readonly copy: RefObject<HTMLDivElement | null>
  readonly cue: RefObject<HTMLDivElement | null>
}

/** Motor Scroll-driven Animations: keyframes amostrados da mesma coreografia, presos à rolagem do trilho. */
function ScrollDrivenHero({ layout, proofReady, textos, prova }: EngineProps) {
  const trackRef = useRef<HTMLElement>(null)
  const rocketRef = useRef<HTMLDivElement>(null)
  const refs: SceneRefs = {
    rocket: useRef<HTMLDivElement>(null),
    core: useRef<SVGPolygonElement>(null),
    exhaust: useRef<HTMLDivElement>(null),
    contrail: useRef<HTMLDivElement>(null),
    up: useRef<HTMLDivElement>(null),
    down: useRef<HTMLDivElement>(null),
    plume: useRef<HTMLDivElement>(null),
    wordmark: useRef<HTMLDivElement>(null),
    copy: useRef<HTMLDivElement>(null),
    cue: useRef<HTMLDivElement>(null),
  }
  const [measure, setMeasure] = useState<HeroMeasure | null>(null)
  const [track, setTrack] = useState<ScrollTrack | null>(null)
  const [copyHidden, setCopyHidden] = useState(false)
  const [revealed, setRevealed] = useState(false)

  useHeroMeasure(rocketRef, (next) =>
    setMeasure((current) =>
      current && Math.abs(current.tail - next.tail) < 0.5 && Math.abs(current.stage - next.stage) < 0.5
        ? current
        : next,
    ),
  )

  useLayoutEffect(() => {
    if (!trackRef.current) return
    const created = createScrollTrack(trackRef.current)
    setTrack(created)
    return () => created.dispose()
  }, [])

  // Keyframes refeitos só quando o tamanho muda (girar o celular, redimensionar a janela)
  useLayoutEffect(() => {
    if (!track || !measure) return
    const frames: HeroFrame[] = []
    const at = (p: number) => {
      const index = Math.round(p * (frames.length - 1))
      return frames[index] ?? heroFrame(toAnimation(p, layout), measure)
    }
    for (let index = 0; index <= SAMPLES; index += 1)
      frames.push(heroFrame(toAnimation(index / SAMPLES, layout), measure))
    const animations: Animation[] = []
    const bind = (element: Element | null, build: (f: HeroFrame) => Keyframe) => {
      const animation = track.animate(
        element,
        sampleKeyframes((p) => build(at(p))),
      )
      if (animation) animations.push(animation)
    }

    bind(refs.rocket.current, (f) => ({
      transform: `translateY(${f.rocketY}px) scaleX(${f.rocketScaleX}) scaleY(${f.rocketScaleY})`,
    }))
    bind(refs.core.current, (f) => ({ opacity: f.ignition }))
    bind(refs.exhaust.current, (f) => ({ transform: `scaleY(${f.exhaustScale})`, opacity: f.exhaustOpacity }))
    bind(refs.contrail.current, (f) => ({ opacity: f.trailOpacity }))
    bind(refs.up.current, (f) => ({ transform: `scaleY(${f.trailUp})` }))
    bind(refs.down.current, (f) => ({ transform: `scaleY(${f.trailDown})` }))
    bind(refs.plume.current, (f) => ({
      transform: `scaleX(${f.plumeWidth}) scaleY(${f.plumeHeight})`,
      opacity: f.plumeVisible,
    }))
    bind(refs.wordmark.current, (f) => ({ opacity: f.wordmarkOpacity }))
    bind(refs.copy.current, (f) => ({ transform: `translateY(${f.copyY}px)`, opacity: f.copyOpacity }))
    bind(refs.cue.current, (f) => ({ opacity: f.cueOpacity }))
    return () => {
      for (const animation of animations) animation.cancel()
    }
    // refs são estáveis; só recria com novo trilho, nova medida ou novo layout
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track, measure, layout])

  // Estados discretos (texto inerte, contagem dos números): um ouvinte passivo, no máximo uma leitura por quadro
  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const element = trackRef.current
      if (!element) return
      const rect = element.getBoundingClientRect()
      const v = toAnimation(clamp01(-rect.top / Math.max(1, rect.height - window.innerHeight)), layout)
      setCopyHidden(heroFrame(v, { tail: 1, stage: 1 }).copyOpacity < 0.05)
      if (v > REVEAL_AT[layout]) setRevealed(true)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [layout])

  const reveal = track && proofReady ? { active: revealed, layout, track } : undefined
  return (
    <>
      <HeroScene
        layout={layout}
        engine="scroll"
        trackRef={trackRef}
        rocketRef={rocketRef}
        sceneRefs={refs}
        copyHidden={copyHidden}
        onSkip={() => scrollPastLaunch(trackRef.current, layout)}
        proof={layout === 'stage' ? reveal : undefined}
        textos={textos}
        prova={prova}
      />
      {layout === 'compact' && reveal ? <ProofSection dados={prova} variant="overlap" stage={reveal} /> : null}
    </>
  )
}

/** Quadro inicial para os elementos animados de fora, antes de os keyframes serem ligados. */
const FIRST = heroFrame(0, { tail: 1, stage: 1 })

interface HeroSceneProps {
  readonly layout: HeroLayout
  readonly engine: 'motion' | 'scroll'
  readonly trackRef: RefObject<HTMLElement | null>
  readonly rocketRef: RefObject<HTMLDivElement | null>
  readonly values?: FrameValues
  readonly sceneRefs?: SceneRefs
  readonly copyHidden: boolean
  readonly onSkip: () => void
  readonly proof?: StageReveal
  readonly textos: HeroTextos
  readonly prova: ProvaDados
}

function HeroScene({
  layout,
  engine,
  trackRef,
  rocketRef,
  values,
  sceneRefs,
  copyHidden,
  onSkip,
  proof,
  textos,
  prova,
}: HeroSceneProps) {
  return (
    <section
      ref={trackRef}
      id="inicio"
      aria-labelledby="hero-title"
      data-layout={layout}
      data-engine={engine}
      className="hero-track relative"
    >
      <div className="hero-geometry hero-stage sticky top-0 isolate overflow-hidden bg-white">
        <div aria-hidden="true" className="absolute inset-0 z-0">
          <SkyArt wordmarkOpacity={values?.wordmarkOpacity} wordmarkRef={sceneRefs?.wordmark} />
        </div>

        <LaunchPlume
          width={values?.plumeWidth}
          height={values?.plumeHeight}
          visible={values?.plumeVisible}
          nodeRef={sceneRefs?.plume}
        />

        {proof ? (
          <div className="absolute inset-0 z-[3]">
            <ProofSection dados={prova} variant="stage" stage={proof} />
          </div>
        ) : null}

        <Contrail
          up={values?.trailUp}
          down={values?.trailDown}
          opacity={values?.trailOpacity}
          containerRef={sceneRefs?.contrail}
          upRef={sceneRefs?.up}
          downRef={sceneRefs?.down}
        />

        <div
          ref={rocketRef}
          className="pointer-events-none absolute top-[var(--logo-top)] left-1/2 z-[6] aspect-[1024/947.2] h-[var(--logo-h)] -translate-x-1/2"
        >
          <motion.div
            ref={sceneRefs?.rocket}
            className="relative h-full w-full origin-bottom will-change-transform"
            style={values ? { y: values.rocketY, scaleX: values.rocketScaleX, scaleY: values.rocketScaleY } : undefined}
          >
            <Exhaust scale={values?.exhaustScale} opacity={values?.exhaustOpacity} nodeRef={sceneRefs?.exhaust} />
            <ItepMark
              tone="white"
              ignition={values?.ignition}
              coreRef={sceneRefs?.core}
              title={textos.simboloAlt}
              className="relative h-full w-auto drop-shadow-[0_18px_28px_rgb(12_63_81/0.28)]"
            />
          </motion.div>
        </div>

        <motion.div
          ref={sceneRefs?.copy}
          data-hero="copy"
          className="absolute inset-x-0 top-[var(--content-top)] z-[5]"
          style={values ? { opacity: values.copyOpacity, y: values.copyY } : undefined}
          inert={copyHidden}
        >
          <HeroCopy textos={textos} />
        </motion.div>

        <motion.div
          ref={sceneRefs?.cue}
          className="hero-cue absolute left-1/2 z-[5] -translate-x-1/2"
          style={values ? { opacity: values.cueOpacity } : undefined}
          inert={copyHidden}
        >
          <ScrollCue label={textos.rolarProxima} onClick={onSkip} still={copyHidden} />
        </motion.div>
      </div>
    </section>
  )
}

function StaticHero({ textos, prova }: { readonly textos: HeroTextos; readonly prova: ProvaDados }) {
  return (
    <>
      <section
        id="inicio"
        aria-labelledby="hero-title"
        className="hero-geometry relative h-svh min-h-[620px] overflow-hidden"
      >
        <SkyArt />
        <div className="absolute top-[var(--logo-top)] left-1/2 aspect-[1024/947.2] h-[var(--logo-h)] -translate-x-1/2">
          <ItepMark
            tone="white"
            title={textos.simboloAlt}
            className="h-full w-auto drop-shadow-[0_18px_28px_rgb(12_63_81/0.28)]"
          />
        </div>
        <div className="absolute inset-x-0 top-[var(--content-top)]">
          <HeroCopy textos={textos} />
        </div>
        <div className="absolute bottom-[clamp(12px,3svh,28px)] left-1/2 -translate-x-1/2">
          <ScrollCue label={textos.rolarProxima} onClick={() => document.getElementById('prova')?.scrollIntoView()} />
        </div>
      </section>
      <ProofSection dados={prova} variant="flow" />
    </>
  )
}

function HeroCopy({ textos }: { readonly textos: HeroTextos }) {
  return (
    <div className="container-site flex flex-col items-center text-center">
      <h1 id="hero-title" className="hero-title max-w-[17em] leading-[0.98] text-petrol-900">
        {textos.titulo}
      </h1>
      <p className="hero-lead mt-[clamp(8px,2svh,18px)] max-w-[40em] leading-normal text-ink-700">{textos.apoio}</p>
      <div className="hero-actions mt-[clamp(14px,3.6svh,32px)] flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <ButtonAnchor href={rotaSecao('diagnostico').slice(1)} size="lg" variant="primary">
          {textos.acaoPrincipal}
          <ArrowRight className="size-[18px] transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
        </ButtonAnchor>
        <ButtonAnchor href={rotaSecao('gargalos').slice(1)} size="lg" variant="glass">
          {textos.acaoSecundaria}
        </ButtonAnchor>
      </div>
    </div>
  )
}

interface ScrollCueProps {
  readonly label: string
  readonly onClick: () => void
  readonly still?: boolean
}

function ScrollCue({ label, onClick, still = false }: ScrollCueProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-full bg-white/60 text-petrol-900 ring-1 ring-white/80 transition hover:bg-white/70 md:bg-white/40 md:backdrop-blur-sm"
    >
      {/* `still`: depois que o texto sai, a seta para de balançar (era uma animação infinita invisível) */}
      <ArrowDown className={still ? 'size-5' : 'size-5 animate-bob'} aria-hidden="true" />
    </button>
  )
}

interface ContrailProps {
  readonly up?: MotionValue<number>
  readonly down?: MotionValue<number>
  readonly opacity?: MotionValue<number>
  readonly containerRef?: Ref<HTMLDivElement>
  readonly upRef?: Ref<HTMLDivElement>
  readonly downRef?: Ref<HTMLDivElement>
}

/** Linha de luz e vapor: acima do ponto de lançamento segue o foguete, abaixo dele desce até o chão. */
function Contrail({ up, down, opacity, containerRef, upRef, downRef }: ContrailProps) {
  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[4]"
      style={opacity ? { opacity } : undefined}
    >
      <motion.div
        ref={upRef}
        className="absolute top-0 left-1/2 h-[var(--tail)] w-[clamp(90px,12vw,160px)] origin-bottom -translate-x-1/2 will-change-transform"
        style={up ? { scaleY: up } : { transform: 'scaleY(0)' }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent,rgb(255_255_255/0.5)_36%,rgb(255_255_255/0.9)_50%,rgb(255_255_255/0.5)_64%,transparent)] [clip-path:polygon(47%_0,53%_0,100%_100%,0_100%)]" />
        <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_14px_3px_rgb(255_255_255/0.9),0_0_36px_8px_rgb(41_163_201/0.5)]" />
      </motion.div>
      <motion.div
        ref={downRef}
        data-hero="cut"
        className="absolute top-[var(--tail)] bottom-0 left-1/2 w-[3px] origin-top -translate-x-1/2 rounded-full bg-white shadow-[0_0_14px_3px_rgb(255_255_255/0.9),0_0_36px_8px_rgb(41_163_201/0.5)] will-change-transform"
        style={down ? { scaleY: down } : { transform: 'scaleY(0)' }}
      />
    </motion.div>
  )
}

interface ExhaustProps {
  readonly scale?: MotionValue<number>
  readonly opacity?: MotionValue<number>
  readonly nodeRef?: Ref<HTMLDivElement>
}

/** Propulsão limpa: feixe afunilado de luz branco-ciano sob o núcleo do foguete. */
function Exhaust({ scale, opacity, nodeRef }: ExhaustProps) {
  return (
    <motion.div
      ref={nodeRef}
      aria-hidden="true"
      className="absolute top-[97%] left-1/2 h-[95%] w-[30%] origin-top -translate-x-1/2"
      style={scale && opacity ? { scaleY: scale, opacity } : { opacity: FIRST.exhaustOpacity }}
    >
      <div className="absolute inset-x-[-70%] top-[-12%] h-[55%] bg-[radial-gradient(closest-side,rgb(191_229_239/0.75),transparent)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#ffffff,rgb(191_229_239/0.95)_30%,rgb(41_163_201/0)_100%)] [clip-path:polygon(22%_0,78%_0,50%_100%)]" />
      <div className="absolute inset-0 bg-white [clip-path:polygon(40%_0,60%_0,50%_70%)]" />
    </motion.div>
  )
}
