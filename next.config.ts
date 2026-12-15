import type { NextConfig } from 'next'

/**
 * Cache Components fica desligado de propósito: com ele ligado o Next 16 não aceita
 * `export const runtime = 'nodejs'`, que o projeto exige em toda rota que pode ler o MongoDB.
 * As páginas são geradas no build (Fase 1, JSON). Na Fase 2 a atualização vem por revalidatePath
 * nas ações do painel (ver README, seção "Fase 2: cache").
 */
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
