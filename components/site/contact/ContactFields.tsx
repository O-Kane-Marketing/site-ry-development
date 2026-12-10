'use client'

import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Roll } from '@/components/site/Roll'

const ASSUNTOS = ['Buying a Home', 'Investing', 'I’m a broker', 'Something else']
const PLACEHOLDER = 'Choose subject'
const EMAIL = /^\S+@\S+\.\S+$/

type Erros = { nome?: boolean; email?: boolean; subject?: boolean; mensagem?: boolean }

export function ContactFields() {
  const raiz = useRef<HTMLLabelElement>(null)
  const sel = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const lista = useRef<HTMLUListElement>(null)
  const area = useRef<HTMLTextAreaElement>(null)
  const [aberto, setAberto] = useState(false)
  const [valor, setValor] = useState('')
  const [erros, setErros] = useState<Erros>({})
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const form = raiz.current?.closest('form')
    if (!form) return
    form.noValidate = true
    const onSubmit = (e: Event) => {
      const campo = (n: string) => form.elements.namedItem(n) as HTMLInputElement | null
      const nome = campo('nome')?.value.trim() ?? ''
      const email = campo('email')?.value.trim() ?? ''
      const mensagem = campo('mensagem')?.value.trim() ?? ''
      const assunto = campo('subject')?.value ?? ''
      const ruim: Erros = {
        nome: !nome,
        email: !email || !EMAIL.test(email),
        subject: !assunto,
        mensagem: !mensagem,
      }
      const alguma = Object.values(ruim).some(Boolean)
      setErros(ruim)
      if (!alguma) {
        setMsg('')
        return
      }
      e.preventDefault()
      e.stopImmediatePropagation()
      setMsg('Please complete the highlighted fields.')
      const primeiro = ruim.nome ? 'nome' : ruim.email ? 'email' : ruim.subject ? null : 'mensagem'
      if (primeiro) (campo(primeiro) as HTMLElement | null)?.focus()
      else botao.current?.focus()
    }
    const onReset = () => {
      setValor('')
      setErros({})
      setMsg('')
      if (area.current) area.current.style.height = ''
    }
    form.addEventListener('submit', onSubmit, true)
    form.addEventListener('reset', onReset)
    return () => {
      form.removeEventListener('submit', onSubmit, true)
      form.removeEventListener('reset', onReset)
    }
  }, [])

  useEffect(() => {
    const fora = (e: MouseEvent) => {
      if (sel.current && !sel.current.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('click', fora)
    return () => document.removeEventListener('click', fora)
  }, [])

  useEffect(() => {
    if (!aberto) return
    const itens = lista.current?.querySelectorAll<HTMLElement>('li')
    const atual = lista.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? itens?.[0]
    atual?.focus()
  }, [aberto])

  const limpa = (k: keyof Erros) => setErros((x) => (x[k] ? { ...x, [k]: false } : x))

  function escolher(v: string) {
    setValor(v)
    limpa('subject')
    setAberto(false)
    botao.current?.focus()
  }

  function teclaBotao(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setAberto(true)
    }
  }

  function teclaItem(e: KeyboardEvent, i: number) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      escolher(ASSUNTOS[i])
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const itens = lista.current?.querySelectorAll<HTMLElement>('li')
      if (!itens) return
      const n = e.key === 'ArrowDown' ? (i + 1) % itens.length : (i - 1 + itens.length) % itens.length
      itens[n].focus()
    } else if (e.key === 'Escape') {
      setAberto(false)
      botao.current?.focus()
    }
  }

  const cls = (base: string, k?: keyof Erros) => (k && erros[k] ? `${base} err` : base)

  return (
    <>
      <label ref={raiz} className={cls('cf', 'nome')}>
        <span className="sr">Name</span>
        <input
          type="text"
          name="nome"
          placeholder="Type your name"
          autoComplete="name"
          required
          onInput={() => limpa('nome')}
        />
      </label>
      <label className={cls('cf', 'email')}>
        <span className="sr">Email</span>
        <input
          type="email"
          name="email"
          placeholder="Type your email"
          autoComplete="email"
          required
          onInput={() => limpa('email')}
        />
      </label>
      <div
        ref={sel}
        className={`${cls('cf csel', 'subject')}${aberto ? ' open' : ''}${valor ? ' has' : ''}`}
        data-select
      >
        <button
          ref={botao}
          type="button"
          className="cs-b"
          aria-haspopup="listbox"
          aria-expanded={aberto}
          data-cursor="Choose"
          onClick={() => setAberto((o) => !o)}
          onKeyDown={teclaBotao}
        >
          <span className="cs-v" data-ph={PLACEHOLDER}>
            {valor || PLACEHOLDER}
          </span>
          <svg className="chev" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        <ul ref={lista} role="listbox" tabIndex={-1}>
          {ASSUNTOS.map((a, i) => (
            <li
              key={a}
              role="option"
              tabIndex={-1}
              data-v={a}
              aria-selected={valor === a ? true : undefined}
              onClick={() => escolher(a)}
              onKeyDown={(e) => teclaItem(e, i)}
            >
              {a}
            </li>
          ))}
        </ul>
        <input type="hidden" name="subject" value={valor} required />
      </div>
      <label className={`${cls('cf', 'mensagem')} cta-m`}>
        <span className="sr">Message</span>
        <textarea
          ref={area}
          name="mensagem"
          rows={1}
          placeholder="Type your message"
          required
          onInput={(e) => {
            limpa('mensagem')
            const t = e.currentTarget
            t.style.height = 'auto'
            t.style.height = `${t.scrollHeight}px`
          }}
        />
      </label>
      <div className="cact">
        <button type="submit" className="btn mbtn" data-roll data-wipe="cream" aria-label="Send">
          <Roll text="Send" />
        </button>
        <p className={msg ? 'cmsg bad' : 'cmsg'} role="status" aria-live="polite">
          {msg}
        </p>
      </div>
    </>
  )
}
