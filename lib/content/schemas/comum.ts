import { z } from 'zod'

/**
 * Blocos comuns a todos os schemas. Regras que servem ao JSON (Fase 1) e ao MongoDB (Fase 2):
 * - todo documento e todo item de lista tem um `slug` único (é a chave do upsert no seed);
 * - itens de lista têm `ordem`, porque o banco não garante a ordem dos documentos;
 * - imagens guardam só o caminho (em public/) ou a URL, nunca o arquivo;
 * - referências entre tipos usam o slug do outro documento (ex.: `servico.solucao`).
 */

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

export const texto = z.string().min(1)

/** Campos de todo documento de "página" (um documento por página na coleção `paginas`). */
export const documentoBase = z.object({ slug: slugSchema })

/** Campos de todo item de lista (um documento por item na coleção do tipo). */
export const itemBase = z.object({ slug: slugSchema, ordem: ordemSchema })

export const linkSchema = itemBase.extend({ rotulo: texto, href: texto })

/** Seção de texto corrido (Processo Seletivo, Política de Privacidade). */
export const secaoDeTextoSchema = itemBase.extend({
  titulo: texto,
  texto: texto,
  /** `true` = texto provisório, ainda sem aprovação da ITEP Jr. */
  provisorio: z.boolean(),
})

export type Imagem = z.infer<typeof imagemSchema>
