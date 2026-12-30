import { useEffect, useState, type ReactNode } from 'react'
import { requestCheckout, requestPortal, requestSubscription } from '../lib/billing'
import type { SubscriptionInfo } from '../lib/billing'

type GateState =
  | { kind: 'loading' }
  | { kind: 'error'; detail: string }
  | { kind: 'ready'; info: SubscriptionInfo }

/** Wraps the reconcile screen: renders it only when the signed-in user has an
 * active subscription or trial, otherwise shows the subscribe panel. When
 * billing is disabled on the deployment the server reports active. */
export function SubscriptionGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GateState>({ kind: 'loading' })
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [justSubscribed] = useState(() => location.hash.includes('checkout=success'))

  useEffect(() => {
    let cancelled = false
    void requestSubscription().then((res) => {
      if (cancelled) return
      setState(res.ok ? { kind: 'ready', info: res } : { kind: 'error', detail: res.detail })
    })
    return () => {
      cancelled = true
    }
  }, [])

  const goContact = () => {
    location.hash = 'contact'
    location.reload()
  }

  const redirect = async (kind: 'checkout' | 'portal') => {
    setBusy(true)
    setActionError(null)
    const res = await (kind === 'checkout' ? requestCheckout() : requestPortal())
    if (res.ok) {
      location.assign(res.url)
    } else {
      setActionError(res.detail)
      setBusy(false)
    }
  }

  if (state.kind === 'loading') {
    return <p className="py-16 text-center text-sm text-ink-faint">Checking your subscription…</p>
  }

  if (state.kind === 'error') {
    return (
      <div className="mx-auto max-w-md border border-line bg-cream p-8 text-center">
        <p className="text-sm text-red-700">Could not check your subscription: {state.detail}</p>
        <button
          type="button"
          onClick={() => location.reload()}
          className="mt-4 border border-line bg-paper px-4 py-2 text-sm font-medium text-ink hover:border-ink-faint"
        >
          Try again
        </button>
      </div>
    )
  }

  const { info } = state
  const managed = info.status === 'active' || info.status === 'trialing'
  const onFreeTrial = info.status === 'free_trial'

  if (info.active) {
    return (
      <div className="space-y-4">
        {justSubscribed && (
          <p className="border border-pine/30 bg-moss px-4 py-3 text-sm text-pine-deep">
            You&rsquo;re in — your subscription is active.
          </p>
        )}
        {children}
        {onFreeTrial && (
          <p className="text-center text-xs text-ink-faint">
            {info.trial_end ? `Free trial until ${info.trial_end} · ` : ''}
            <button
              type="button"
              onClick={goContact}
              className="underline hover:text-pine"
            >
              Contact us to continue after the trial
            </button>
            {actionError && <span className="ml-2 text-red-700">{actionError}</span>}
          </p>
        )}
        {managed && (
          <p className="text-center text-xs text-ink-faint">
            {info.status === 'trialing' && info.trial_end
              ? `Free trial until ${info.trial_end} · `
              : ''}
            <button
              type="button"
              onClick={() => void redirect('portal')}
              disabled={busy}
              className="underline hover:text-pine disabled:opacity-60"
            >
              Manage billing
            </button>
            {actionError && <span className="ml-2 text-red-700">{actionError}</span>}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md border border-line bg-cream p-8">
      <h2 className="font-serif text-2xl font-medium tracking-tight text-ink">Your 14-day beta trial has ended</h2>
      <p className="mt-1 text-sm text-ink-soft">
        Need more time to test during Public Beta, or ready for the Solo plan ($49/user/month
        with 25 AI statement reads; spreadsheet reconciliation is never metered)? Contact us
        or email{' '}
        <a href="mailto:support@tieoutap.com" className="font-semibold text-pine hover:underline">
          support@tieoutap.com
        </a>{' '}
        and we&rsquo;ll extend your beta access or set up your subscription.
      </p>
      <ul className="mt-4 space-y-2 text-sm text-ink-soft">
        <li>— Your files still never leave the browser</li>
        <li>— Full access resumes as soon as your subscription is set up</li>
      </ul>
      {info.status === 'canceled' && (
        <p className="mt-4 border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700">
          Your previous subscription has ended — contact us to continue.
        </p>
      )}
      {actionError && (
        <p className="mt-4 border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700">{actionError}</p>
      )}
      <button
        type="button"
        onClick={goContact}
        className="mt-6 w-full btn-primary px-4 py-2 text-sm font-semibold"
      >
        Contact us to subscribe
      </button>
      <p className="mt-3 text-center text-xs text-ink-faint">
        We&rsquo;ll get back to you and set up your subscription.
      </p>
    </div>
  )
}
