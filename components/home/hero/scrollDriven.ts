/**
 * Scroll-driven Animations (Chrome/Edge 115+, Safari 26+): a animação fica presa à rolagem
 * e roda no compositor, fora da thread principal. Mesmo com o JavaScript ocupado,
 * o quadro acompanha o dedo, sem o atraso de ler a rolagem e redesenhar a cada evento.
 */

/** Quantas amostras da coreografia viram keyframes (interpolação linear entre elas). */
export const SAMPLES = 120

type ViewTimelineCtor = new (options: { subject: Element; axis?: 'block' | 'inline' }) => AnimationTimeline

export function supportsScrollDriven(): boolean {
  if (typeof window === 'undefined' || !('ViewTimeline' in window) || typeof CSS === 'undefined') return false
  return CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: contain 0% contain 100%')
}

export interface ScrollTrack {
  /** Liga keyframes amostrados (offset 0 a 1 = do topo do trilho no topo da tela até o fim do trilho). */
  readonly animate: (element: Element | null, keyframes: Keyframe[]) => Animation | null
  readonly dispose: () => void
}

export function createScrollTrack(subject: Element): ScrollTrack {
  const ViewTimeline = (window as unknown as { ViewTimeline: ViewTimelineCtor }).ViewTimeline
  const timeline = new ViewTimeline({ subject, axis: 'block' })
  const running: Animation[] = []
  return {
    animate(element, keyframes) {
      if (!element) return null
      const options = {
        timeline,
        rangeStart: 'contain 0%',
        rangeEnd: 'contain 100%',
        fill: 'both',
        easing: 'linear',
      } as KeyframeAnimationOptions
      const animation = element.animate(keyframes, options)
      running.push(animation)
      return animation
    },
    dispose() {
      for (const animation of running.splice(0)) animation.cancel()
    },
  }
}

/** Amostra uma função do progresso de rolagem (0 a 1) em keyframes com offset. */
export function sampleKeyframes(build: (scrollProgress: number) => Keyframe): Keyframe[] {
  return Array.from({ length: SAMPLES + 1 }, (_, index) => {
    const progress = index / SAMPLES
    return { ...build(progress), offset: progress }
  })
}
