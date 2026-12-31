import { z } from 'zod'
import { documentoBase, itemBase, seoSchema, slugSchema, texto } from './comum'

/** Materiais gratuitos (content/materiais.json), oferecidos na Home e em /materiais. */

export const materialSchema = itemBase.extend({
  tipo: z.enum(['planilha', 'ebook']),
  titulo: texto,
  descricao: texto,
  servico: slugSchema,
  /**
   * Página de download fora deste site. Com link, o botão abre essa página; com `null`, abre o formulário
   * do próprio site. Só preencha depois de abrir o link e ver que não há aviso de segurança.
   */
  linkDownload: z
    .string()
    .regex(/^https:\/\//, 'Use o link completo, começando com https://')
    .nullable(),
})

export type Material = z.infer<typeof materialSchema>

/** Textos da página /materiais (content/materiais-pagina.json). */
export const materiaisPaginaSchema = documentoBase.extend({
  seo: seoSchema,
  titulo: texto,
  apoio: texto,
  tipos: z.object({ planilha: texto, ebook: texto }),
  lista: z.object({ titulo: texto, verServico: texto }),
  /** Texto do link da Home para /materiais. */
  linkDaHome: texto,
  /** `false` desabilita o formulário e mostra `avisoDesconectado` (Home e /materiais). */
  formularioConectado: z.boolean(),
  avisoDesconectado: texto,
  provisorio: z.boolean(),
})

export type MateriaisPagina = z.infer<typeof materiaisPaginaSchema>
