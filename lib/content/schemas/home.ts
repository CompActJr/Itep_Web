import { z } from 'zod'
import { documentoBase, itemBase, seoSchema, texto } from './comum'

/** Página inicial (content/home.json). As métricas também aparecem no Quem somos e no Portfólio. */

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
    /** Botão sob o seletor: leva ao índice das soluções (soluções e catálogo completo). */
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

export type Metrica = z.infer<typeof metricaSchema>
export type Home = z.infer<typeof homeSchema>
