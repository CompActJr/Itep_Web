import { z } from 'zod'
import { documentoBase, imagemSchema, itemBase, linkSchema, texto } from './comum'

/** Dados globais do site (content/site.json): contato, menu, rodapé e textos de interface. */

export const iconeAtalhoSchema = z.enum(['calendario', 'camadas', 'whatsapp', 'instagram'])

export const siteSchema = documentoBase.extend({
  nome: texto,
  razaoSocial: texto,
  cnpj: texto,
  descricao: texto,
  lema: texto,
  /** Data de fundação (AAAA-MM-DD): os "anos de mercado" são calculados a partir dela. */
  fundacao: z.iso.date(),
  contato: z.object({
    whatsappExibicao: texto,
    /** Só dígitos, com DDI e DDD (usado no link wa.me). */
    whatsappNumero: z.string().regex(/^\d{12,13}$/),
    email: z.email(),
    site: texto,
    horario: texto,
  }),
  endereco: z.object({
    rua: texto,
    predio: texto,
    referencia: texto,
    cidade: texto,
    estado: texto,
    cep: texto,
    instituicao: texto,
    instituicaoSigla: texto,
  }),
  redes: z.array(itemBase.extend({ rotulo: texto, usuario: texto, url: z.url() })),
  navegacao: z.array(linkSchema),
  menu: z.object({
    rotuloInicio: texto,
    rotuloNavegacao: texto,
    titulo: texto,
    abrir: texto,
    fechar: texto,
    agendar: texto,
    agendarLongo: texto,
    whatsapp: texto,
    processoSeletivo: z.object({ rotulo: texto, apoio: texto, href: texto }),
  }),
  mensagensWhatsapp: z.object({ padrao: texto, diagnostico: texto, agendar: texto, flutuante: texto }),
  rodape: z.object({
    descricao: texto,
    colunaInstitucional: texto,
    colunaSolucoes: texto,
    colunaContato: texto,
    links: z.array(linkSchema),
    privacidade: z.object({ rotulo: texto, href: texto }),
    creditos: texto,
    rotuloRede: texto,
    /** Última linha do endereço: "{cidade} - {estado}, CEP {cep}". */
    cidadeCep: texto,
    /** "© {ano} {razaoSocial}. CNPJ {cnpj}." */
    direitos: texto,
  }),
  chamadaFinal: z.object({
    titulo: texto,
    apoio: texto,
    /** Texto original do Portfólio de Serviços, guardado para aprovação da versão curta. */
    original: texto,
    acaoPrincipal: texto,
    acaoWhatsapp: texto,
  }),
  interface: z.object({
    trilha: texto,
    inicio: texto,
    voltarTopo: texto,
    falarWhatsapp: texto,
    rolarProxima: texto,
    verResumo: texto,
    fotoPendente: texto,
    pularConteudo: texto,
    /** Selo das seções com `provisorio: true`. */
    provisorio: texto,
    /** Texto alternativo das logos de clientes: "Logo {nome}". */
    logoDe: texto,
  }),
  imagens: z.object({ pessoaEquipe: imagemSchema }),
  naoEncontrada: z.object({ titulo: texto, apoio: texto, voltar: texto, verSolucoes: texto }),
  /** Atalhos da página 404. `texto` e `href` aceitam {solucoes}, {servicos} e {whatsapp}. */
  atalhos: z.object({
    titulo: texto,
    itens: z.array(itemBase.extend({ icone: iconeAtalhoSchema, titulo: texto, texto: texto, href: texto })),
  }),
})

export type Site = z.infer<typeof siteSchema>
export type IconeAtalho = z.infer<typeof iconeAtalhoSchema>
