/**
 * Cores oficiais do Manual de Identidade Visual da ITEP Jr. (pág. 7, "Padrão Cromático").
 * Valores RGB declarados pelo manual (não os da conversão CMYK de um visualizador de PDF, que saem mais saturados).
 */
export const BRAND = {
  /** C85 M6 Y0 K0 - início do degradê */
  light: '#29A3C9',
  /** C93 M23 Y6 K1 - cor chapada (letras do logotipo) */
  blue: '#177EAE',
  /** C98 M28 Y13 K3 - meio do degradê */
  mid: '#0C6F9B',
  /** C96 M42 Y38 K30 - fim do degradê */
  dark: '#0C3F51',
} as const

/** Degradê horizontal do símbolo: claro à esquerda, escuro à direita. */
export const BRAND_GRADIENT_STOPS = [
  { offset: 0, color: BRAND.light },
  { offset: 0.48, color: BRAND.mid },
  { offset: 1, color: BRAND.dark },
] as const

/** Versões monocromáticas previstas no manual (pág. 6 e 15). */
export const BRAND_SOLID = {
  white: '#ffffff',
  blue: BRAND.blue,
  black: '#000000',
} as const
