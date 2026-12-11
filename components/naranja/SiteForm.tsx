'use client'

/**
 * Form helper: posts the fields to /api/forms/<formId> as JSON, adds the honeypot and shows the
 * sending/success/error states. Children are the ported fields (`name` = payload key; `nome`,
 * `email`, `telefone` and `mensagem` are known, any other name goes as an extra field).
 * Both `enviado` and `pendente_configuracao` show success to the visitor.
 */
import { type FormEvent, type ReactNode, useState } from 'react'
import { labels } from '@/lib/naranja/labels'

type Estado = 'ocioso' | 'enviando' | 'sucesso' | 'erro'

export function SiteForm({
  formId,
  children,
  className,
  botao = labels.send,
  mensagemSucesso = labels.sent,
  mensagemErro = labels.sendError,
}: {
  formId: string
  children: ReactNode
  className?: string
  botao?: ReactNode
  mensagemSucesso?: ReactNode
  mensagemErro?: ReactNode
}) {
  const [estado, setEstado] = useState<Estado>('ocioso')
  // The API's status of the last send (`enviado`, or `pendente_configuracao` when nothing was mailed).
  const [resultado, setResultado] = useState<string | undefined>()
  const [invalidos, setInvalidos] = useState<string[]>([])

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const dados: Record<string, string> = {}
    for (const [k, v] of new FormData(form)) if (typeof v === 'string' && v !== '') dados[k] = v
    // Choice fields that are not inputs (a `[data-key]` dropdown): the picked `data-val`, or the
    // first option while the visitor kept the default.
    for (const el of form.querySelectorAll<HTMLElement>('[data-key]')) {
      const k = el.dataset.key
      const v = el.dataset.val || el.querySelector('[role=option]')?.textContent?.trim()
      if (k && v && !dados[k]) dados[k] = v
    }
    setEstado('enviando')
    setInvalidos([])
    try {
      const resposta = await fetch(`/api/forms/${encodeURIComponent(formId)}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(dados),
        // A request that never answers ends as an error, so the visitor can try again.
        signal: AbortSignal.timeout(20_000),
      })
      const corpo = (await resposta.json().catch(() => ({}))) as {
        status?: string
        campos?: string[]
      }
      if (resposta.ok) {
        setResultado(corpo.status)
        setEstado('sucesso')
        form.reset()
        return
      }
      setInvalidos(corpo.campos ?? [])
      setEstado('erro')
    } catch {
      setEstado('erro')
    }
  }

  return (
    <form
      className={['nw-form', className].filter(Boolean).join(' ')}
      onSubmit={enviar}
      noValidate={false}
      data-form-id={formId}
      data-estado={estado}
      data-resultado={resultado}
      aria-busy={estado === 'enviando'}
    >
      {children}
      <div className="nw-form__hp" aria-hidden="true">
        <label>
          {labels.honeypot}
          <input type="text" name="nw_hp" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button type="submit" disabled={estado === 'enviando'}>
        {botao}
      </button>
      <p role="status" aria-live="polite" className="nw-form__estado">
        {estado === 'sucesso' ? mensagemSucesso : null}
      </p>
      {estado === 'erro' ? (
        <p role="alert" className="nw-form__erro" data-campos={invalidos.join(',')}>
          {mensagemErro}
        </p>
      ) : null}
    </form>
  )
}
