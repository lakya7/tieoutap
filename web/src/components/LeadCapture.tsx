import { useState } from 'react'
import { track } from '../lib/analytics'

/** Same Web3Forms inbox relay as the contact form — public by design; only
 * the email typed into this form is sent, never reconciliation data. */
const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined

type Status = 'idle' | 'sending' | 'sent' | 'error'

export function LeadCapture() {
  const [status, setStatus] = useState<Status>('idle')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (!WEB3FORMS_ACCESS_KEY) {
      setStatus('error')
      return
    }
    setStatus('sending')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: 'New design-partner interest from tieoutap.com',
          from_name: 'TieOut AP design-partner form',
          email: data.get('email'),
          message: 'Design-partner interest signup (email only).',
        }),
      })
      const json: { success?: boolean } = await res.json()
      if (json.success) {
        setStatus('sent')
        track('lead_submitted')
        form.reset()
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="border-t border-line bg-sky/45">
      <div className="mx-auto max-w-5xl px-6 py-20 text-center lg:px-12">
        <div className="editorial-card rounded-3xl px-8 py-14 sm:px-12">
          <p>
            <span className="inline-flex items-center rounded-full bg-moss px-4 py-1 text-[13px] font-bold uppercase tracking-[0.06em] text-pine">
              Design partners
            </span>
          </p>
          <h2 className="mt-4 font-display text-4xl font-normal leading-[1.1] text-ink sm:text-[3rem]">
            Reconcile supplier statements every month?{' '}
            <em className="italic text-pine">Help shape TieOut AP.</em>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
            We&rsquo;re onboarding a small group of controllers, AP teams, and
            accounting firms as design partners — hands-on help with your real
            statements, and a direct line on what gets built next. Leave your
            email and we&rsquo;ll get in touch.
          </p>
          {status === 'sent' ? (
            <p className="mx-auto mt-6 max-w-md rounded-2xl border border-mint/25 bg-mint-soft px-4 py-3 text-base font-semibold text-[#067647]">
              Thanks — we&rsquo;ll be in touch shortly.
            </p>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="lead-email" className="sr-only">
                Work email
              </label>
              <input
                id="lead-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="min-w-0 flex-1 rounded-full border border-line bg-white px-5 py-3 text-base text-ink placeholder:text-ink-faint focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/20"
              />
              <button
                type="submit"
                disabled={status === 'sending'}
                className="shrink-0 btn-primary px-7 py-3 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'sending' ? 'Sending…' : 'I\u2019m interested →'}
              </button>
            </form>
          )}
          {status === 'error' && (
            <p className="mt-3 text-sm font-medium text-red-700" role="alert">
              Could not send — please try again, or use the contact form below.
            </p>
          )}
          <p className="mt-4 text-sm text-ink-faint">
            Only your email is sent — nothing else, and never any files.
          </p>
        </div>
      </div>
    </section>
  )
}
