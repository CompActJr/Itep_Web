import { Clock, Globe, Mail, MapPin } from 'lucide-react'
import Link from 'next/link'
import type { ComponentType } from 'react'
import { ItepLogo } from '@/components/brand/ItepLogo'
import { InstagramGlyph, LinkedinGlyph, WhatsAppGlyph } from '@/components/brand/SocialIcons'
import { Squiggle } from '@/components/brand/Squiggle'
import type { Site, Solucao } from '@/lib/content/schemas'
import { ROTAS, rotaSolucao } from '@/lib/rotas'
import { linkWhatsapp, preencher } from '@/lib/text'

/** Glifo de cada rede pelo slug em content/site.json (redes sem glifo aparecem só com o nome). */
const GLIFOS_DE_REDE: Readonly<Record<string, ComponentType<{ readonly className?: string }>>> = {
  instagram: InstagramGlyph,
  linkedin: LinkedinGlyph,
}

/** Em telas de toque cada link ganha ~42px de altura (antes 19px); com mouse mantém o ritmo compacto. */
const LINK = 'inline-block text-mist-300 transition-colors hover:text-white pointer-coarse:py-2.5'
const COLUNA = 'm-0 font-sans text-xs font-bold tracking-[0.1em] text-white uppercase'

type FooterProps = {
  readonly site: Site
  readonly solucoes: readonly Solucao[]
}

export function Footer({ site, solucoes }: FooterProps) {
  const { rodape, contato, endereco } = site
  const ano = new Date().getFullYear()
  const links = [...rodape.links].sort((a, b) => a.ordem - b.ordem)
  const redes = [...site.redes].sort((a, b) => a.ordem - b.ordem)

  return (
    <footer className="on-dark relative isolate overflow-hidden bg-petrol-950 text-white">
      <Squiggle
        tone="dark"
        variant="curl"
        className="pointer-events-none absolute -top-10 -right-16 -z-10 w-[clamp(260px,30vw,460px)]"
      />
      <div className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_0.75fr_1.15fr_1.3fr] lg:gap-10">
        <div className="flex flex-col gap-5">
          <Link href={ROTAS.inicio} className="w-fit rounded-lg" aria-label={site.menu.rotuloInicio}>
            {/* Fundo escuro: versão branca, sem degradê (manual, Aplicações) */}
            <ItepLogo tone="white" className="h-[60px] w-auto" />
          </Link>
          <p className="max-w-sm text-[15px] leading-relaxed text-mist-300">{rodape.descricao}</p>
          <div className="flex gap-2">
            {redes.map((rede) => {
              const Glifo = GLIFOS_DE_REDE[rede.slug]
              return (
                <a
                  key={rede.slug}
                  href={rede.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 ring-1 ring-white/20 transition hover:bg-white/10"
                  aria-label={preencher(rodape.rotuloRede, { rede: `${rede.rotulo} ${rede.usuario}` })}
                >
                  {Glifo ? <Glifo className="size-5" /> : <span className="text-sm font-semibold">{rede.rotulo}</span>}
                </a>
              )
            })}
          </div>
        </div>

        <nav aria-label={rodape.colunaInstitucional} className="flex flex-col gap-4">
          <h2 className={COLUNA}>{rodape.colunaInstitucional}</h2>
          <ul className="flex flex-col gap-2.5 text-[15px] pointer-coarse:gap-0">
            {links.map((item) => (
              <li key={item.slug}>
                <Link href={item.href} className={LINK}>
                  {item.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={rodape.colunaSolucoes} className="flex flex-col gap-4">
          <h2 className={COLUNA}>{rodape.colunaSolucoes}</h2>
          <ul className="flex flex-col gap-2.5 text-[15px] pointer-coarse:gap-0">
            {solucoes.map((solucao) => (
              <li key={solucao.slug}>
                <Link href={rotaSolucao(solucao.slug)} className={LINK}>
                  {solucao.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-4">
          <h2 className={COLUNA}>{rodape.colunaContato}</h2>
          <ul className="flex flex-col gap-3.5 text-[15px] text-mist-300">
            <li>
              <a
                href={linkWhatsapp(contato.whatsappNumero, site.mensagensWhatsapp.padrao)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-start gap-3 hover:text-white pointer-coarse:-my-2 pointer-coarse:py-2"
              >
                <WhatsAppGlyph className="mt-0.5 size-[18px] shrink-0 text-sky-300" />
                {contato.whatsappExibicao}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${contato.email}`}
                className="inline-flex items-start gap-3 hover:text-white pointer-coarse:-my-2 pointer-coarse:py-2"
              >
                <Mail className="mt-0.5 size-[18px] shrink-0 text-sky-300" aria-hidden="true" />
                {contato.email}
              </a>
            </li>
            <li>
              <a
                href={`https://${contato.site}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-start gap-3 hover:text-white pointer-coarse:-my-2 pointer-coarse:py-2"
              >
                <Globe className="mt-0.5 size-[18px] shrink-0 text-sky-300" aria-hidden="true" />
                {contato.site}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 size-[18px] shrink-0 text-sky-300" aria-hidden="true" />
              {contato.horario}
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-[18px] shrink-0 text-sky-300" aria-hidden="true" />
              <address className="not-italic">
                {endereco.rua}
                <br />
                {endereco.referencia}
                <br />
                {endereco.instituicao}
                <br />
                {preencher(rodape.cidadeCep, { cidade: endereco.cidade, estado: endereco.estado, cep: endereco.cep })}
              </address>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-3 py-6 text-sm text-mist-400 md:flex-row md:items-center md:justify-between">
          <p>{preencher(rodape.direitos, { ano, razaoSocial: site.razaoSocial, cnpj: site.cnpj })}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link
              href={rodape.privacidade.href}
              className="inline-block hover:text-white pointer-coarse:-my-2 pointer-coarse:py-2"
            >
              {rodape.privacidade.rotulo}
            </Link>
            <span>{rodape.creditos}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
