import { z } from 'zod'

/**
 * Schemas de todo o conteúdo do site.
 *
 * Os mesmos schemas validam os arquivos de content/ (Fase 1) e os documentos do MongoDB (Fase 2).
 * Regras para servir aos dois:
 * - todo documento e todo item de lista tem um `slug` único (é a chave do upsert no seed);
 * - itens de lista têm `ordem`, porque o banco não garante a ordem dos documentos;
 * - imagens guardam só o caminho (em public/) ou a URL, nunca o arquivo;
 * - referências entre tipos usam o slug do outro documento (ex.: `servico.solucao`).
 *
 * Textos com **asteriscos** marcam negrito (ver components/ui/RichText.tsx).
 * Textos com {chave} recebem valores na hora de exibir (ver lib/text.ts).
 */

// ---------------------------------------------------------------- blocos comuns

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use letras minúsculas, números e hífens (ex.: gestao-financeira).')

export const ordemSchema = z.number().int().nonnegative()

/** Caminho de um arquivo em public/ (começa com "/") ou URL absoluta. */
export const caminhoImagemSchema = z
  .string()
  .regex(/^(\/|https?:\/\/)/, 'Use o caminho em public/ (ex.: /images/fotos/equipe.webp) ou uma URL.')

export const imagemSchema = z.object({
  src: caminhoImagemSchema,
  alt: z.string(),
  largura: z.number().int().positive(),
  altura: z.number().int().positive(),
})

export const seoSchema = z.object({
  titulo: z.string().min(1),
  descricao: z.string().min(1),
})

const texto = z.string().min(1)

/** Campos de todo documento de "página" (um documento por página na coleção `paginas`). */
const documentoBase = z.object({ slug: slugSchema })

/** Campos de todo item de lista (um documento por item na coleção do tipo). */
const itemBase = z.object({ slug: slugSchema, ordem: ordemSchema })

const linkSchema = itemBase.extend({ rotulo: texto, href: texto })

// ---------------------------------------------------------------- site (dados globais)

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

// ---------------------------------------------------------------- soluções, serviços e gargalos

export const iconeSolucaoSchema = z.enum(['chess', 'report', 'money', 'data', 'flow'])

export const solucaoSchema = itemBase.extend({
  nome: texto,
  nomeCurto: texto,
  icone: iconeSolucaoSchema,
  /** Frase de abertura, derivada do bloco "PARA EMPRESAS QUE" do Portfólio de Serviços. */
  resumo: texto,
  /** Texto do portfólio, mostrado em "Ver descrição completa". */
  dores: z.array(texto).min(1),
  /** Uma linha por dor (até 12 palavras), mostrada por padrão. */
  doresResumo: z.array(texto).min(1),
})

export const servicoSchema = itemBase.extend({
  nome: texto,
  /** Slug da solução a que o serviço pertence. */
  solucao: slugSchema,
  /** Uma linha (até 10 palavras), mostrada por padrão. */
  resumo: texto,
  /** Ferramentas ou escopo, como no portfólio (lista não exaustiva). */
  ferramentas: texto,
  /** Descrição completa para a página do serviço. `null` enquanto a ITEP não enviar. */
  descricao: z.string().nullable(),
})

export const iconeEntregavelSchema = z.enum([
  'calculator',
  'percent',
  'target',
  'wallet',
  'layers',
  'calendar',
  'map',
  'workflow',
  'gauge',
  'chart',
  'package',
  'trending',
  'route',
  'grid',
  'ruler',
  'search',
  'flag',
  'scale',
])

export const gargaloSchema = itemBase.extend({
  rotulo: texto,
  sintoma: texto,
  solucao: slugSchema,
  servicos: z.array(slugSchema).min(1),
  antes: texto,
  depois: texto,
  entregaveis: z.array(itemBase.extend({ icone: iconeEntregavelSchema, rotulo: texto, legenda: texto })).length(3),
  /**
   * Descrição do desenho do gargalo para leitores de tela (Antes e Depois). O desenho em si fica em
   * components/home/bottlenecks/visuals/ (um por slug); gargalo novo sem desenho mostra só o texto.
   */
  visual: z.object({ antes: texto, depois: texto }),
})

// ---------------------------------------------------------------- portfólio

export const caseSchema = itemBase.extend({
  titulo: texto,
  cliente: z.string().nullable(),
  servicos: z.array(slugSchema),
  destaques: z.array(texto),
})

export const depoimentoSchema = itemBase.extend({
  pessoa: texto,
  cargo: z.string().nullable(),
  empresa: texto,
  /** Trecho literal, quando existe. Nunca inventar. */
  citacao: z.string().nullable(),
  /** Resumo em terceira pessoa do que o cliente destacou. */
  resumo: texto,
})

export const clienteSchema = itemBase.extend({
  nome: texto,
  segmento: z.string().nullable(),
  logo: caminhoImagemSchema.nullable(),
  servico: slugSchema.nullable(),
})

export const materialSchema = itemBase.extend({
  tipo: z.enum(['planilha', 'ebook']),
  titulo: texto,
  servico: slugSchema,
})

/** Membros da equipe, agrupados por `diretoria` (slug de um tópico em `quem-somos.json`, diretorias.itens). */
export const membroSchema = itemBase.extend({
  nome: texto,
  cargo: texto,
  /** Slug do tópico do Quem Somos a que o membro pertence (ex.: presidente, marketing). */
  diretoria: slugSchema.nullable(),
  /** `null` enquanto a ITEP não enviar o retrato (o card mostra o espaço reservado). */
  foto: imagemSchema.nullable(),
  linkedin: z.url().nullable(),
})

// ---------------------------------------------------------------- páginas

export const metricaSchema = itemBase.extend({
  tipo: z.enum(['anos', 'numero', 'texto']),
  /** `numero`: valor que anima na contagem. */
  valor: z.number().optional(),
  prefixo: z.string().optional(),
  /** `texto`: o que aparece como está (ex.: "9,8"). */
  exibicao: z.string().optional(),
  rotulo: texto,
  visual: z.enum(['linha-do-tempo', 'projetos', 'satisfacao', 'interior']),
  legendaInicio: z.string().optional(),
  legendaFim: z.string().optional(),
})

export const homeSchema = documentoBase.extend({
  seo: seoSchema,
  hero: z.object({ titulo: texto, apoio: texto, acaoPrincipal: texto, acaoSecundaria: texto, simboloAlt: texto }),
  prova: z.object({
    titulo: texto,
    tituloSemClientes: texto,
    clientesTitulo: texto,
    metricas: z.array(metricaSchema).min(1),
  }),
  gargalos: z.object({
    titulo: texto,
    apoio: texto,
    /** Botão sob o seletor: leva à página de Serviços (soluções e catálogo completo). */
    conhecaServicos: texto,
    painel: z.object({
      solucaoSingular: texto,
      solucaoPlural: texto,
      conectorLista: texto,
      comparar: texto,
      antes: texto,
      depois: texto,
      recebe: texto,
      verSolucao: texto,
      resolver: texto,
    }),
  }),
  comoFunciona: z.object({
    titulo: texto,
    apoio: texto,
    passos: z.array(itemBase.extend({ titulo: texto, texto: texto })).min(1),
  }),
  quemSomos: z.object({ titulo: texto, texto: texto, acao: texto }),
  cases: z.object({ titulo: texto, verPortfolio: texto, casesTitulo: texto }),
  materiais: z.object({
    titulo: texto,
    apoio: texto,
    receber: texto,
    fechar: texto,
    formulario: z.object({
      rotulo: texto,
      placeholder: texto,
      enviar: texto,
      enviando: texto,
      sucessoTitulo: texto,
      sucesso: texto,
      erroEmail: texto,
      erroEnvio: texto,
    }),
  }),
  diagnostico: z.object({ titulo: texto, apoio: texto, whatsappTitulo: texto }),
})

export const catalogoSchema = documentoBase.extend({
  seo: seoSchema,
  indice: z.object({
    titulo: texto,
    apoio: texto,
    acaoPrincipal: texto,
    acaoServicos: texto,
    mapaRotulo: texto,
    solucoesRotulo: texto,
    servicosRotulo: texto,
    indiceRotulo: texto,
    verSolucao: texto,
    cartao: z.object({ titulo: texto, apoio: texto, acao: texto }),
  }),
  solucao: z.object({
    doresRotulo: texto,
    chamada: texto,
    verCompleta: texto,
    servicosTitulo: texto,
    verFerramentas: texto,
    mudaTitulo: texto,
    mudaApoio: texto,
    outrasTitulo: texto,
    acaoPrincipal: texto,
    acaoServicos: texto,
    servicosRotulo: texto,
    resolver: texto,
    verServico: texto,
  }),
  servico: z.object({
    trilhaServicos: texto,
    ferramentasTitulo: texto,
    ferramentasApoio: texto,
    descricaoPendente: texto,
    parteDe: texto,
    gargalosTitulo: texto,
    outrosTitulo: texto,
    acaoPrincipal: texto,
    acaoSolucao: texto,
    resolver: texto,
  }),
})

const fotoDaTripulacaoSchema = itemBase.extend({
  /** `null` = espaço reservado (a ITEP ainda vai enviar a foto). */
  imagem: imagemSchema.nullable(),
  rotulo: texto,
  especificacao: z.string().nullable(),
  legenda: z.string().nullable(),
})

export const iconeValorSchema = z.enum(['crew', 'rocket', 'fuel', 'plane', 'pride'])

export const quemSomosSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  introducao: texto,
  acoes: z.object({ agendar: texto, valores: texto, conhecer: texto }),
  equipe: imagemSchema.extend({ legenda: texto }),
  /** Seção "Nossa cultura": apoio e parágrafos separados por linha em branco. */
  cultura: z.object({
    titulo: texto,
    apoio: texto,
    texto: texto,
    /** `true` = texto de exemplo, ainda sem aprovação da ITEP Jr. */
    provisorio: z.boolean(),
  }),
  /**
   * Seção "Quem somos": os tópicos (diretorias) do time. Os membros ficam em content/membros.json (ou na
   * coleção `membros` na Fase 2) e apontam para o slug do tópico no campo `diretoria`.
   */
  diretorias: z.object({
    titulo: texto,
    apoio: texto,
    /** Nome curto da foto reservada do membro (aparece no espaço reservado). */
    rotuloFoto: texto,
    /** Cena e tamanho da foto do membro (vai no title do espaço reservado). */
    especificacaoFoto: texto,
    itens: z.array(itemBase.extend({ nome: texto, resumo: texto })),
  }),
  tripulacao: z.object({ titulo: texto, fotos: z.array(fotoDaTripulacaoSchema) }),
  diferencial: z.object({
    titulo: texto,
    itens: z.array(itemBase.extend({ titulo: texto, texto: texto })),
    /** Slugs que já aparecem nos cartões de números da página. */
    ocultarNaPagina: z.array(slugSchema),
  }),
  valores: z.object({
    titulo: texto,
    itens: z.array(itemBase.extend({ icone: iconeValorSchema, titulo: texto, texto: texto, resumo: texto })),
  }),
  processoSeletivo: z.object({
    publico: texto,
    titulo: texto,
    acao: texto,
    instagram: texto,
    lema: texto,
    lemaDestaque: texto,
  }),
})

export const portfolioSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  apoio: texto,
  acoes: z.object({ agendar: texto, verCases: texto }),
  numeros: z.object({
    clientesRotulo: texto,
    logosRotulo: texto,
    /** Clientes cujas logos aparecem empilhadas na abertura. */
    logos: z.array(slugSchema),
    /** Métricas da Home (slug em home.json, prova.metricas) repetidas na abertura. */
    metricas: z.array(slugSchema),
  }),
  casesTitulo: texto,
  caso: z.object({ construido: texto, quero: texto }),
  depoimentosTitulo: texto,
  depoimentos: z.object({ listaTitulo: texto, resumoSelo: texto }),
  clientesTitulo: texto,
  convite: z.object({ titulo: texto, acao: texto }),
})

export const formularioContatoTextosSchema = z.object({
  campos: z.object({ nome: texto, empresa: texto, whatsapp: texto, email: texto, gargalo: texto, mensagem: texto }),
  placeholders: z.object({ whatsapp: texto, email: texto }),
  outroDesafio: texto,
  consentimento: z.object({ antes: texto, link: texto, depois: z.string() }),
  enviar: texto,
  enviando: texto,
  erroEnvio: texto,
  erros: z.object({
    nome: texto,
    empresa: texto,
    whatsapp: texto,
    email: texto,
    gargalo: texto,
    mensagem: texto,
    consentimento: texto,
  }),
  sucesso: z.object({
    titulo: texto,
    texto: texto,
    protocolo: texto,
    gargalo: texto,
    whatsapp: texto,
    whatsappMensagem: texto,
    novo: texto,
  }),
})

export const contatoSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  apoio: texto,
  canais: z.object({ titulo: texto, whatsapp: texto, email: texto, horario: texto, endereco: texto }),
  formulario: formularioContatoTextosSchema,
})

const secaoDeTextoSchema = itemBase.extend({
  titulo: texto,
  texto: texto,
  /** `true` = texto provisório, ainda sem aprovação da ITEP Jr. */
  provisorio: z.boolean(),
})

export const processoSeletivoSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  apoio: texto,
  acoes: z.object({ instagram: texto, valores: texto }),
  convite: z.object({ publico: texto, titulo: texto, lema: texto, lemaDestaque: texto }),
  provisorio: z.boolean(),
  secoes: z.array(secaoDeTextoSchema),
})

export const politicaPrivacidadeSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  apoio: texto,
  provisorio: z.boolean(),
  atualizadaEm: z.iso.date().nullable(),
  /** "Atualizada em {data}" */
  rotuloAtualizacao: texto,
  secoes: z.array(secaoDeTextoSchema),
})

// ---------------------------------------------------------------- tipos

export type Site = z.infer<typeof siteSchema>
export type Solucao = z.infer<typeof solucaoSchema>
export type Servico = z.infer<typeof servicoSchema>
export type Gargalo = z.infer<typeof gargaloSchema>
export type Entregavel = Gargalo['entregaveis'][number]
export type IconeEntregavel = z.infer<typeof iconeEntregavelSchema>
export type IconeSolucao = z.infer<typeof iconeSolucaoSchema>
export type IconeValor = z.infer<typeof iconeValorSchema>
export type IconeAtalho = z.infer<typeof iconeAtalhoSchema>
export type Case = z.infer<typeof caseSchema>
export type Depoimento = z.infer<typeof depoimentoSchema>
export type Cliente = z.infer<typeof clienteSchema>
export type Material = z.infer<typeof materialSchema>
export type Membro = z.infer<typeof membroSchema>
export type Metrica = z.infer<typeof metricaSchema>
export type Home = z.infer<typeof homeSchema>
export type Catalogo = z.infer<typeof catalogoSchema>
export type QuemSomos = z.infer<typeof quemSomosSchema>
export type Portfolio = z.infer<typeof portfolioSchema>
export type Contato = z.infer<typeof contatoSchema>
export type FormularioContatoTextos = z.infer<typeof formularioContatoTextosSchema>
export type ProcessoSeletivo = z.infer<typeof processoSeletivoSchema>
export type PoliticaPrivacidade = z.infer<typeof politicaPrivacidadeSchema>
export type Imagem = z.infer<typeof imagemSchema>

// ---------------------------------------------------------------- mapa arquivo -> coleção

/**
 * Onde cada tipo mora. Usado pela leitura (lib/content) e pelo seed (scripts/seed.ts).
 * - `lista`: o arquivo é um array; cada item vira um documento na coleção.
 * - `pagina`: o arquivo é um objeto; vira um documento na coleção, identificado pelo slug.
 */
export const TIPOS = {
  site: { arquivo: 'site.json', colecao: 'site', formato: 'pagina', slug: 'site', schema: siteSchema },
  home: { arquivo: 'home.json', colecao: 'paginas', formato: 'pagina', slug: 'home', schema: homeSchema },
  catalogo: {
    arquivo: 'catalogo.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'catalogo',
    schema: catalogoSchema,
  },
  quemSomos: {
    arquivo: 'quem-somos.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'quem-somos',
    schema: quemSomosSchema,
  },
  portfolio: {
    arquivo: 'portfolio.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'portfolio',
    schema: portfolioSchema,
  },
  contato: { arquivo: 'contato.json', colecao: 'paginas', formato: 'pagina', slug: 'contato', schema: contatoSchema },
  processoSeletivo: {
    arquivo: 'processo-seletivo.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'processo-seletivo',
    schema: processoSeletivoSchema,
  },
  politicaPrivacidade: {
    arquivo: 'politica-de-privacidade.json',
    colecao: 'paginas',
    formato: 'pagina',
    slug: 'politica-de-privacidade',
    schema: politicaPrivacidadeSchema,
  },
  solucoes: { arquivo: 'solucoes.json', colecao: 'solucoes', formato: 'lista', schema: solucaoSchema },
  servicos: { arquivo: 'servicos.json', colecao: 'servicos', formato: 'lista', schema: servicoSchema },
  gargalos: { arquivo: 'gargalos.json', colecao: 'gargalos', formato: 'lista', schema: gargaloSchema },
  cases: { arquivo: 'cases.json', colecao: 'cases', formato: 'lista', schema: caseSchema },
  depoimentos: { arquivo: 'depoimentos.json', colecao: 'depoimentos', formato: 'lista', schema: depoimentoSchema },
  clientes: { arquivo: 'clientes.json', colecao: 'clientes', formato: 'lista', schema: clienteSchema },
  materiais: { arquivo: 'materiais.json', colecao: 'materiais', formato: 'lista', schema: materialSchema },
  membros: { arquivo: 'membros.json', colecao: 'membros', formato: 'lista', schema: membroSchema },
} as const

export type TipoDeConteudo = keyof typeof TIPOS
