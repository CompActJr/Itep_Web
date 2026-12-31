'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck, LoaderCircle, Send } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { cn } from '@/lib/cn'
import type { Home, Material } from '@/lib/content/schemas'
import { criarSchemaMaterial, type EstadoEnvio, type RespostaFormulario } from '@/lib/formularios'
import { preencher } from '@/lib/text'

interface LeadCaptureFormProps {
  readonly material: Material
  readonly slugsDosMateriais: readonly string[]
  readonly textos: Home['materiais']['formulario']
  /** Com aviso, o formulário fica desabilitado: nada é enviado. `null` = envio conectado. */
  readonly aviso: string | null
}

type Campos = { email: string; material: string }

/**
 * Captura de e-mail para o material gratuito. Enquanto não há onde guardar o pedido (Fase 1), a página passa
 * um `aviso` e os campos ficam desabilitados. Na Fase 2 o envio para /api/materiais vira um lead no Painel.
 */
export function LeadCaptureForm({ material, slugsDosMateriais, textos, aviso }: LeadCaptureFormProps) {
  const inputId = useId()
  const errorId = `${inputId}-erro`
  const avisoId = `${inputId}-aviso`
  const desligado = aviso !== null
  const [state, setState] = useState<EstadoEnvio<{ readonly email: string }>>({ status: 'idle' })
  const schema = useMemo(() => criarSchemaMaterial(textos, slugsDosMateriais), [textos, slugsDosMateriais])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Campos>({ resolver: zodResolver(schema), defaultValues: { email: '', material: material.slug } })

  const onSubmit = handleSubmit(async (values) => {
    if (desligado) return
    setState({ status: 'submitting' })
    try {
      const resposta = await fetch('/api/materiais', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const corpo = (await resposta.json()) as RespostaFormulario
      if (!resposta.ok || !corpo.ok) throw new Error('Pedido recusado pela API')
      setState({ status: 'success', email: values.email })
    } catch {
      setState({ status: 'error' })
    }
  })

  if (state.status === 'success') {
    return (
      <div role="status" className="flex items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-sky-200">
        <CircleCheck className="mt-0.5 size-5 shrink-0 text-azul-700" aria-hidden="true" />
        <p className="m-0 text-[15px] leading-snug text-ink-700">
          <strong className="text-petrol-900">{textos.sucessoTitulo}</strong>{' '}
          {preencher(textos.sucesso, { email: state.email })}
        </p>
      </div>
    )
  }

  const submitting = state.status === 'submitting'

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-medium text-petrol-900">
        {textos.rotulo}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          type="email"
          autoComplete="email"
          placeholder={textos.placeholder}
          disabled={desligado}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? errorId : desligado ? avisoId : undefined}
          className={cn(
            'h-11 min-w-0 flex-1 rounded-full bg-white px-4 text-[15px] text-petrol-900 ring-1 outline-none placeholder:text-ink-500 focus-visible:ring-2 focus-visible:ring-azul-700 disabled:cursor-not-allowed disabled:bg-paper',
            errors.email ? 'ring-alert' : 'ring-line',
          )}
          {...register('email')}
        />
        <button
          type="submit"
          disabled={submitting || desligado}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-azul-700 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-azul-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          {submitting ? textos.enviando : textos.enviar}
        </button>
      </div>
      {desligado ? (
        <p id={avisoId} className="m-0 text-sm font-medium text-alert">
          {aviso}
        </p>
      ) : null}
      {errors.email ? (
        <p id={errorId} className="m-0 text-sm text-alert">
          {errors.email.message}
        </p>
      ) : null}
      {state.status === 'error' ? (
        <p role="alert" className="m-0 text-sm text-alert">
          {textos.erroEnvio}
        </p>
      ) : null}
    </form>
  )
}
