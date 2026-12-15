import { Fragment } from 'react'

/**
 * Texto com destaques em negrito marcados por **asteriscos** (como os trechos em negrito do portfólio).
 * Só isso: nada de HTML vindo dos dados.
 */
export function RichText({ text, strongClassName }: { readonly text: string; readonly strongClassName?: string }) {
  const parts = text.split('**')
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <strong key={index} className={strongClassName ?? 'font-bold'}>
            {part}
          </strong>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  )
}
