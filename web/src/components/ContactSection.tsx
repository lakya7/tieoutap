import { useState } from 'react'
import { track } from '../lib/analytics'

/** Access key for the Web3Forms relay that forwards contact-form submissions
 * to the site owner's inbox. Public by design (it only identifies the inbox);
 * only the fields typed into this form are sent — never reconciliation data. */
const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined

type Status = 'idle' | 'sending' | 'sent' | 'error'

export function ContactSection() {
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (!WEB3FORMS_ACCESS_KEY) {
      setStatus('error')
      setError('Contact form is not configured yet — email us directly at support@tieoutap.com.')
      return
    }
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: 'New enquiry from tieoutap.com',
          from_name: 'TieOut AP contact form',
          name: data.get('name'),
          email: data.get('email'),
          message: data.get('message'),
        }),
      })
      const json: { success?: boolean; message?: string } = await res.json()
      if (json.success) {
        setStatus('sent')
        track('contact_submitted')
        form.reset()
      } else {
        setStatus('error')
        setError(json.message || 'Something went wrong — please try again.')
      }
    } catch {
      setStatus('error')
      setError('Could not send — check your connection and try again.')
    }
  }

  return (
    <section id="contact" className="border-t border-line bg-paper">
      <div className="mx-auto max-w-4xl px-6 py-24 lg:px-12">
        <p className="text-center">
          <span className="inline-flex items-center rounded-full bg-moss px-4 py-1 text-[13px] font-bold uppercase tracking-[0.06em] text-pine">
            Contact
          </span>
        </p>
        <h2 className="mt-4 text-center font-display text-[2.5rem] font-normal leading-[1.08] text-ink sm:text-[3.5rem]">
          Get in <em className="italic text-pine">touch.</em>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg leading-relaxed text-ink-soft">
          Beta feedback, a statement or ERP export format we should support, or a walkthrough for your team &mdash;
          send a message below or email{' '}
          <a href="mailto:support@tieoutap.com" className="font-semibold text-pine hover:underline">
            support@tieoutap.com
          </a>{' '}
          directly.
        </p>
        <p className="mt-2 text-center text-sm text-ink-faint">
          Built by Jay Ramavathu at VSQUARE SOLUTIONS &middot; Fremont, USA
        </p>
        {status === 'sent' ? (
          <div className="mt-10 rounded-2xl border border-mint/25 bg-mint-soft p-8 text-center">
            <p className="text-xl font-bold text-[#067647]">Message sent</p>
            <p className="mt-2 text-base text-[#067647]/90">
              Thanks for reaching out — we&rsquo;ll get back to you shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="editorial-card mt-10 space-y-5 p-7 sm:p-10">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-[15px] font-semibold text-ink">
                  Name <span className="text-pine">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  className="mt-1.5 w-full rounded-xl border border-line bg-cream/60 px-4 py-3 text-base text-ink placeholder:text-ink-faint focus:border-pine focus:bg-white focus:outline-none focus:ring-2 focus:ring-pine/20"
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-[15px] font-semibold text-ink">
                  Email <span className="text-pine">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className="mt-1.5 w-full rounded-xl border border-line bg-cream/60 px-4 py-3 text-base text-ink placeholder:text-ink-faint focus:border-pine focus:bg-white focus:outline-none focus:ring-2 focus:ring-pine/20"
                  placeholder="jane@company.com"
                />
              </div>
            </div>
            <div>
              <label htmlFor="contact-message" className="block text-[15px] font-semibold text-ink">
                Message <span className="text-pine">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={5}
                className="mt-1.5 w-full rounded-xl border border-line bg-cream/60 px-4 py-3 text-base text-ink placeholder:text-ink-faint focus:border-pine focus:bg-white focus:outline-none focus:ring-2 focus:ring-pine/20"
                placeholder="How can we help?"
              />
            </div>
            {status === 'error' && (
              <p className="text-sm font-medium text-red-700" role="alert">
                {error}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-ink-faint">
                Only what you type here is sent — your reconciliation files stay in your browser.
              </p>
              <button
                type="submit"
                disabled={status === 'sending'}
                className="shrink-0 btn-primary px-7 py-3 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'sending' ? 'Sending…' : 'Send message →'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
