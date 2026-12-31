import { ItepMark } from '@/components/brand/ItepMark'

/**
 * Visual das páginas de texto (Processo Seletivo, Política de Privacidade) e do 404: o símbolo da ITEP num círculo branco, dentro da rota
 * pontilhada girando, o mesmo desenho do medalhão das páginas de solução.
 */
export function MarkMedallion() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[400px]">
      <div className="absolute inset-[4%] motion-safe:animate-[spin_70s_linear_infinite]">
        <svg viewBox="0 0 200 200" className="size-full overflow-visible">
          <circle
            cx="100"
            cy="100"
            r="96"
            fill="none"
            stroke="rgb(255 255 255 / 0.42)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="0 7.2"
          />
        </svg>
        <span className="absolute top-1/2 left-0 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgb(0_0_0/0.3)]">
          <svg viewBox="0 0 24 24" className="size-5">
            <polygon points="12,2 22,21 16.5,21 12,12 7.5,21 2,21" fill="#0C6F9B" />
          </svg>
        </span>
      </div>
      <div className="absolute inset-[17%] rounded-full bg-white/6 ring-1 ring-white/15" />
      <div className="absolute inset-[29%] flex items-center justify-center rounded-full bg-white shadow-[0_40px_80px_-30px_rgb(0_0_0/0.75)] ring-8 ring-white/15">
        <ItepMark className="h-[50%] w-auto" />
      </div>
    </div>
  )
}
