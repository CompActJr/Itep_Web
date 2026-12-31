'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, ChevronDown, CircleCheck, LoaderCircle } from 'lucide-react'
import Link from 'next/link'
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { type FieldError, useForm } from 'react-hook-form'
import { WhatsAppGlyph } from '@/components/brand/SocialIcons'
import { useGargalo, useSite } from '@/components/providers/SiteProvider'
import { Button, ButtonAnchor } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { FormularioContatoTextos, Gargalo } from '@/lib/content/schemas'
import {
  type ContatoValores,
  criarSchemaContato,
  type EstadoEnvio,
  OUTRO_GARGALO,
  type PedidoDeContato,
  type RespostaFormulario,
} from '@/lib/formularios'
import { linkWhatsapp, preencher } from '@/lib/text'
import { useHydrated } from '@/lib/useHydrated'

interface ContactFormProps {
  readonly textos: FormularioContatoTextos
  readonly gargalos: readonly Pick<Gargalo, 'slug' | 'rotulo'>[]
  /** id do título que nomeia o formulário. */
  readonly labelledBy: string
}

type Sucesso = { readonly protocolo: string; readonly pedido: PedidoDeContato }

/**
 * Formulário de diagnóstico (Home, #diagnostico) e de contato (/contato).
 * Envia para /api/contato, que valida com o mesmo schema e manda o pedido por e-mail (ver README,
 * "Formulários").
 */
export function ContactForm({ textos, gargalos, labelledBy }: ContactFormProps) {
  const site = useSite()
  const { selected } = useGargalo()
  const hydrated = useHydrated()
  const [state, setState] = useState<EstadoEnvio<Sucesso>>({ status: 'idle' })
  const slugs = useMemo(() => gargalos.map((gargalo) => gargalo.slug), [gargalos])
  const schema = useMemo(() => criarSchemaContato(textos.erros, slugs), [textos.erros, slugs])
  const rotulos = useMemo(
    () =>
      new Map<string, string>([
        ...gargalos.map((g) => [g.slug, g.rotulo] as const),
        [OUTRO_GARGALO, textos.outroDesafio],
      ]),
    [gargalos, textos.outroDesafio],
  )
  const vazio = (gargalo: string): ContatoValores => ({
    nome: '',
    empresa: '',
    whatsapp: '',
    email: '',
    gargalo,
    mensagem: '',
    consentimento: false,
    assunto: '',
  })

  const {
    register,
    handleSubmit,
    setValue,
    getFieldState,
    reset,
    formState: { errors },
  } = useForm<ContatoValores, unknown, PedidoDeContato>({
    resolver: zodResolver(schema),
    defaultValues: vazio(selected),
  })

  // O gargalo escolhido na seção interativa (ou na página da solução) chega pré-selecionado, até o usuário mudar aqui.
  useEffect(() => {
    if (!getFieldState('gargalo').isDirty) setValue('gargalo', selected)
  }, [selected, getFieldState, setValue])

  const onSubmit = handleSubmit(async (pedido) => {
    setState({ status: 'submitting' })
    try {
      const resposta = await fetch('/api/contato', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pedido),
      })
      const corpo = (await resposta.json()) as RespostaFormulario
      if (!resposta.ok || !corpo.ok) throw new Error('Pedido recusado pela API')
      setState({ status: 'success', protocolo: corpo.protocolo, pedido })
    } catch {
      setState({ status: 'error' })
    }
  })

  if (state.status === 'success') {
    const startOver = () => {
      reset(vazio(selected))
      setState({ status: 'idle' })
    }
    return (
      <SuccessCard
        textos={textos.sucesso}
        protocolo={state.protocolo}
        pedido={state.pedido}
        rotuloDoGargalo={rotulos.get(state.pedido.gargalo) ?? state.pedido.gargalo}
        whatsappNumero={site.contato.whatsappNumero}
        onReset={startOver}
      />
    )
  }

  const submitting = state.status === 'submitting'
  const { campos, placeholders } = textos

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-labelledby={labelledBy}
      className="flex flex-col gap-5 rounded-[32px] bg-white p-[clamp(20px,3vw,36px)] shadow-[0_40px_80px_-48px_rgb(12_63_81/0.55)] ring-1 ring-line"
    >
      {/* Campo-armadilha contra robôs: fora da tela, da tabulação e do leitor de tela (ver lib/formularios.ts) */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <input type="text" tabIndex={-1} autoComplete="off" {...register('assunto')} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={campos.nome} error={errors.nome}>
          {(props) => <TextInput {...props} autoComplete="name" {...register('nome')} />}
        </Field>
        <Field label={campos.empresa} error={errors.empresa}>
          {(props) => <TextInput {...props} autoComplete="organization" {...register('empresa')} />}
        </Field>
        <Field label={campos.whatsapp} error={errors.whatsapp}>
          {(props) => (
            <TextInput
              {...props}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={placeholders.whatsapp}
              {...register('whatsapp')}
            />
          )}
        </Field>
        <Field label={campos.email} error={errors.email}>
          {(props) => (
            <TextInput
              {...props}
              type="email"
              autoComplete="email"
              placeholder={placeholders.email}
              {...register('email')}
            />
          )}
        </Field>
      </div>

      {/* Lista de opção única: chega preenchida com o gargalo escolhido na Home ou na página da solução */}
      <Field label={campos.gargalo} error={errors.gargalo}>
        {(props) => (
          <span className="relative block">
            <select
              {...props}
              className={cn(INPUT_CLASS, 'appearance-none pr-11', props['aria-invalid'] ? 'ring-alert' : 'ring-line')}
              {...register('gargalo')}
            >
              {[...rotulos].map(([slug, rotulo]) => (
                <option key={slug} value={slug}>
                  {rotulo}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-azul-700"
              aria-hidden="true"
            />
          </span>
        )}
      </Field>

      <Field label={campos.mensagem} error={errors.mensagem}>
        {(props) => (
          <textarea
            {...props}
            rows={3}
            className={cn(INPUT_CLASS, 'h-auto resize-none py-3', props['aria-invalid'] ? 'ring-alert' : 'ring-line')}
            {...register('mensagem')}
          />
        )}
      </Field>

      <div className="flex flex-col gap-1.5">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug text-ink-700">
          <input
            type="checkbox"
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-azul-700 pointer-coarse:size-6"
            aria-invalid={errors.consentimento ? true : undefined}
            {...register('consentimento')}
          />
          <span>
            {textos.consentimento.antes}
            <Link
              href={site.rodape.privacidade.href}
              className="font-medium text-azul-800 underline underline-offset-2"
            >
              {textos.consentimento.link}
            </Link>
            {textos.consentimento.depois}
          </span>
        </label>
        {errors.consentimento ? <p className="m-0 text-sm text-alert">{errors.consentimento.message}</p> : null}
      </div>

      {state.status === 'error' ? (
        <p role="alert" className="m-0 rounded-2xl bg-alert/8 px-4 py-3 text-sm text-alert">
          {textos.erroEnvio}
        </p>
      ) : null}

      {/* Antes da hidratação o navegador enviaria o formulário sozinho, com os dados pessoais na URL */}
      <Button type="submit" variant="primary" size="lg" disabled={submitting || !hydrated} className="w-full">
        {submitting ? <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> : null}
        {submitting ? textos.enviando : textos.enviar}
        {submitting ? null : <ArrowRight className="size-[18px]" aria-hidden="true" />}
      </Button>
    </form>
  )
}

const INPUT_CLASS =
  'h-12 w-full rounded-2xl bg-white px-4 text-[15px] text-petrol-900 ring-1 outline-none transition-shadow placeholder:text-ink-500 focus-visible:ring-2 focus-visible:ring-azul-700'

interface ControlProps {
  readonly id: string
  readonly 'aria-invalid': true | undefined
  readonly 'aria-describedby': string | undefined
}

interface FieldProps {
  readonly label: string
  readonly error: FieldError | undefined
  readonly children: (props: ControlProps) => ReactNode
}

function Field({ label, error, children }: FieldProps) {
  const id = useId()
  const errorId = `${id}-erro`
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-petrol-900">
        {label}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? errorId : undefined })}
      {error ? (
        <p id={errorId} className="m-0 text-sm text-alert">
          {error.message}
        </p>
      ) : null}
    </div>
  )
}

const TextInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<'input'>>(function TextInput(
  { className, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(INPUT_CLASS, rest['aria-invalid'] ? 'ring-alert' : 'ring-line', className)}
      {...rest}
    />
  )
})

interface SuccessCardProps {
  readonly textos: FormularioContatoTextos['sucesso']
  readonly protocolo: string
  readonly pedido: PedidoDeContato
  readonly rotuloDoGargalo: string
  readonly whatsappNumero: string
  readonly onReset: () => void
}

function SuccessCard({ textos, protocolo, pedido, rotuloDoGargalo, whatsappNumero, onReset }: SuccessCardProps) {
  const cartaoRef = useRef<HTMLDivElement>(null)
  const tituloRef = useRef<HTMLHeadingElement>(null)

  // O cartão é bem mais baixo que o formulário: sem isto a confirmação ficaria acima da tela, e o foco se perderia
  useEffect(() => {
    tituloRef.current?.focus({ preventScroll: true })
    cartaoRef.current?.scrollIntoView({ block: 'start' })
  }, [])

  const primeiroNome = pedido.nome.split(' ')[0] ?? pedido.nome
  const mensagem = preencher(textos.whatsappMensagem, {
    nome: pedido.nome,
    empresa: pedido.empresa,
    protocolo,
    gargalo: rotuloDoGargalo,
  })

  return (
    <div
      ref={cartaoRef}
      role="status"
      className="flex scroll-mt-[calc(var(--nav-h)+16px)] flex-col items-start gap-5 rounded-[32px] bg-white p-[clamp(24px,3vw,40px)] shadow-[0_40px_80px_-48px_rgb(12_63_81/0.55)] ring-1 ring-line"
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-sky-100 text-azul-700">
        <CircleCheck className="size-8" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-2">
        <h3
          ref={tituloRef}
          tabIndex={-1}
          className="m-0 text-[clamp(24px,2.4vw,32px)] leading-tight font-bold tracking-[-0.015em] outline-none"
        >
          {preencher(textos.titulo, { nome: primeiroNome })}
        </h3>
        <p className="m-0 text-[15px] leading-relaxed text-ink-600">{textos.texto}</p>
      </div>
      <dl className="m-0 grid w-full gap-3 rounded-2xl bg-sky-50 p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-ink-600">{textos.protocolo}</dt>
          <dd className="font-label m-0 font-medium text-petrol-900">{protocolo}</dd>
        </div>
        <div>
          <dt className="text-ink-600">{textos.gargalo}</dt>
          <dd className="m-0 font-medium text-petrol-900">{rotuloDoGargalo}</dd>
        </div>
      </dl>
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <ButtonAnchor href={linkWhatsapp(whatsappNumero, mensagem)} target="_blank" rel="noreferrer" variant="accent">
          <WhatsAppGlyph className="size-[18px]" />
          {textos.whatsapp}
        </ButtonAnchor>
        <Button variant="outline" onClick={onReset}>
          {textos.novo}
        </Button>
      </div>
    </div>
  )
}
