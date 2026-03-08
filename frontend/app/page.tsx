'use client'

import { useMemo, useState } from 'react'
import type { FormEventHandler } from 'react'
import { ClickEvent, useSocket } from '@/hooks/useSocket'

type CreateResponse = {
  message: string
  shortUrl: string
  shortCode: string
}

type FormState = {
  longUrl: string
  expiresAt: string
  maxClicks: string
}

const initialForm: FormState = {
  longUrl: '',
  expiresAt: '',
  maxClicks: '',
}

export default function Home() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
  const { clicks, totalClicks, connected } = useSocket()
  const [form, setForm] = useState<FormState>(initialForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState<CreateResponse | null>(null)
  const [copied, setCopied] = useState(false)

  const shortUrlPreview = useMemo(() => {
    if (!created?.shortUrl) {
      return ''
    }
    return created.shortUrl
  }, [created])

  const onSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault()
    setError('')
    setCopied(false)
    setCreated(null)

    if (!form.longUrl.trim()) {
      setError('long url is required')
      return
    }

    const payload: {
      longUrl: string
      expiresAt?: string
      maxClicks?: number
    } = { longUrl: form.longUrl.trim() }

    if (form.expiresAt) {
      payload.expiresAt = new Date(form.expiresAt).toISOString()
    }

    if (form.maxClicks) {
      payload.maxClicks = Number(form.maxClicks)
    }

    try {
      setIsSubmitting(true)
      const response = await fetch(`${backendUrl}/api/shorten`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'failed to create short url')
        return
      }

      setCreated(data as CreateResponse)
    } catch {
      setError('could not reach backend, check if backend is running')
    } finally {
      setIsSubmitting(false)
    }
  }

  const copyShortUrl = async () => {
    if (!shortUrlPreview) {
      return
    }
    await navigator.clipboard.writeText(shortUrlPreview)
    setCopied(true)
  }

  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">url shortener</p>
        <h1>ship links that expire, limit clicks, and stream activity live.</h1>
        <p className="subtitle">
          frontend is connected to your express + socket io backend at{' '}
          <code>{backendUrl}</code>
        </p>
      </section>

      <section className="grid">
        <article className="panel">
          <h2>create short link</h2>
          <form className="form" onSubmit={onSubmit}>
            <label>
              long url
              <input
                type="url"
                placeholder="https://example.com/very-long-url"
                value={form.longUrl}
                onChange={(event) => setForm((prev) => ({ ...prev, longUrl: event.target.value }))}
                required
              />
            </label>

            <div className="row">
              <label>
                expires at (optional)
                <input
                  type="datetime-local"
                  value={form.expiresAt}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, expiresAt: event.target.value }))
                  }
                />
              </label>

              <label>
                max clicks (optional)
                <input
                  type="number"
                  min={1}
                  placeholder="100"
                  value={form.maxClicks}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, maxClicks: event.target.value }))
                  }
                />
              </label>
            </div>

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'creating...' : 'create short link'}
            </button>
          </form>

          {error && <p className="error">{error}</p>}

          {created && (
            <div className="result">
              <p className="label">short link ready</p>
              <a href={created.shortUrl} target="_blank" rel="noreferrer">
                {created.shortUrl}
              </a>
              <div className="result-actions">
                <button type="button" onClick={copyShortUrl}>
                  {copied ? 'copied' : 'copy link'}
                </button>
                <span>code: {created.shortCode}</span>
              </div>
            </div>
          )}
        </article>

        <article className="panel">
          <h2>live clicks</h2>
          <div className="stats">
            <div>
              <span className="value">{totalClicks}</span>
              <span className="muted">click events received</span>
            </div>
            <div className={`socket ${connected ? 'on' : 'off'}`}>
              socket {connected ? 'connected' : 'disconnected'}
            </div>
          </div>

          <ul className="feed">
            {clicks.length === 0 && <li className="empty">no click events yet</li>}
            {clicks.map((click: ClickEvent, index) => (
              <li key={`${click.shortCode}-${click.clickedAt}-${index}`}>
                <p>
                  <strong>/{click.shortCode}</strong> opened from {click.country || 'unknown'}
                </p>
                <p className="muted">total clicks: {click.clickCount}</p>
                <p className="muted">{new Date(click.clickedAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  )
}
