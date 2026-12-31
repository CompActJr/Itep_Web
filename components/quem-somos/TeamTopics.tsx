import { BrandPhoto } from '@/components/brand/BrandPhoto'
import type { Membro, QuemSomos } from '@/lib/content/schemas'
import { preencher } from '@/lib/text'
import { RocketTrail } from './RocketTrail'

interface TeamTopicsProps {
  readonly diretorias: QuemSomos['diretorias']
  readonly membros: readonly Membro[]
  /** "Foto pendente: {especificacao}" (content/site.json, interface.fotoPendente). */
  readonly fotoPendente: string
}

/**
 * Os tópicos do Quem Somos (Presidente, Marketing, Comercial e Projetos): cada um com o foguetinho que
 * atravessa a tela quando o título entra em cena e os membros da diretoria (foto, nome e função).
 * Os membros vêm de content/membros.json; na Fase 2, da coleção `membros` do MongoDB.
 */
export function TeamTopics({ diretorias, membros, fotoPendente }: TeamTopicsProps) {
  const topicos = [...diretorias.itens].sort((a, b) => a.ordem - b.ordem)

  return (
    <div className="flex flex-col gap-[clamp(40px,5vw,72px)]">
      {topicos.map((topico, index) => {
        const equipe = membros.filter((membro) => membro.diretoria === topico.slug).sort((a, b) => a.ordem - b.ordem)
        return (
          <article
            key={topico.slug}
            id={topico.slug}
            aria-labelledby={`${topico.slug}-titulo`}
            className="flex flex-col gap-6"
          >
            <header className="flex flex-col gap-3">
              <div className="flex items-center gap-x-4">
                <span
                  aria-hidden="true"
                  className="font-label flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[13px] text-sky-100 ring-1 ring-white/25"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3
                  id={`${topico.slug}-titulo`}
                  className="font-wide m-0 text-[clamp(32px,3.6vw,52px)] leading-none text-white uppercase"
                >
                  {topico.nome}
                </h3>
                <RocketTrail />
              </div>
              <p className="m-0 max-w-[62ch] text-[15px] leading-relaxed text-sky-100 md:text-base">{topico.resumo}</p>
            </header>

            {equipe.length > 0 ? (
              <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {equipe.map((membro) => (
                  <li key={membro.slug} className="flex">
                    <MemberCard
                      membro={membro}
                      rotuloFoto={diretorias.rotuloFoto}
                      especificacao={diretorias.especificacaoFoto}
                      fotoPendente={fotoPendente}
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </article>
        )
      })}
    </div>
  )
}

interface MemberCardProps {
  readonly membro: Membro
  /** "Retrato do membro": nome curto da foto, mostrado no espaço reservado enquanto ela não chega. */
  readonly rotuloFoto: string
  /** "retrato do membro, vertical, 800 × 1000 px": cena e tamanho pedidos para a foto. */
  readonly especificacao: string
  readonly fotoPendente: string
}

/** Card de um membro: foto (ou espaço reservado), nome e função. */
function MemberCard({ membro, rotuloFoto, especificacao, fotoPendente }: MemberCardProps) {
  const { foto } = membro

  return (
    <article className="group flex w-full flex-col gap-3 rounded-[26px] bg-white p-3 shadow-[0_28px_54px_-38px_rgb(0_0_0/0.85)] ring-1 ring-sky-200 transition-transform duration-300 hover:-translate-y-1">
      {foto ? (
        <BrandPhoto
          src={foto.src}
          alt={foto.alt}
          slot={rotuloFoto}
          className="aspect-[4/5]"
          imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
          sizes="(min-width: 1280px) 250px, (min-width: 1024px) 280px, (min-width: 640px) 45vw, 88vw"
        />
      ) : (
        <BrandPhoto
          alt=""
          slot={rotuloFoto}
          spec={especificacao}
          pendingTitle={preencher(fotoPendente, { especificacao })}
          className="aspect-[4/5]"
        />
      )}
      <div className="flex flex-col gap-0.5 px-2 pb-2">
        <h4 className="m-0 text-[17px] leading-snug font-semibold text-petrol-900">{membro.nome}</h4>
        <p className="m-0 text-[14px] leading-snug font-medium text-ink-600">{membro.cargo}</p>
      </div>
    </article>
  )
}
