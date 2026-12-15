type ClassValue = string | false | null | undefined

/** Junta classes condicionais sem dependências extras. */
export function cn(...values: readonly ClassValue[]): string {
  return values.filter((value): value is string => typeof value === 'string' && value.length > 0).join(' ')
}
