import { type FormEvent, useState } from 'react'
import { supabase } from '../lib/supabase'

type Mode = 'signin' | 'signup'

interface AuthPanelProps {
  onSampleRun: () => void
}

export function AuthPanel({ onSampleRun }: AuthPanelProps) {
  const [mode, setMode] = useState<Mode>('signin')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase) return
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') ?? '')
    const password = String(data.get('password') ?? '')
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) setError(error.message)
      } else {
        const { data: result, error } = await supabase.auth.signUp({ email, password })
        if (error) {
          setError(error.message)
        } else if (!result.session) {
          setNotice('Check your email for a confirmation link, then sign in.')
          setMode('signin')
        }
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="editorial-card mx-auto max-w-md p-8">
      <h2 className="font-display text-3xl font-normal text-ink">
        {mode === 'signin' ? (
          <>
            Sign in to <em className="italic text-pine">reconcile</em>
          </>
        ) : (
          <>
            Create your <em className="italic text-pine">account</em>
          </>
        )}
      </h2>
      <p className="mt-1.5 text-sm text-ink-soft">
        Your files still never leave the browser — the account only unlocks the
        reconciliation screen.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="auth-email" className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-faint">
            Email
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-1.5 w-full rounded-xl border border-line bg-cream/60 px-3.5 py-2.5 text-sm focus:border-pine focus:bg-white focus:outline-none focus:ring-2 focus:ring-pine/20"
          />
        </div>
        <div>
          <label htmlFor="auth-password" className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-faint">
            Password
          </label>
          <input
            id="auth-password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            className="mt-1.5 w-full rounded-xl border border-line bg-cream/60 px-3.5 py-2.5 text-sm focus:border-pine focus:bg-white focus:outline-none focus:ring-2 focus:ring-pine/20"
          />
        </div>
        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>
        )}
        {notice && (
          <p className="rounded-xl border border-mint/25 bg-mint-soft px-3.5 py-2.5 text-sm text-[#067647]">{notice}</p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full btn-primary px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {busy ? 'Working…' : mode === 'signin' ? 'Sign in' : 'Sign up'}
        </button>
        <p className="text-center text-xs text-ink-faint">
          By continuing you agree to our{' '}
          <a href="#terms" className="font-medium text-pine hover:underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="#privacy-policy" className="font-medium text-pine hover:underline">
            Privacy Policy
          </a>
          .
        </p>
      </form>
      <p className="mt-4 text-center text-sm text-ink-soft">
        {mode === 'signin' ? (
          <>
            New here?{' '}
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(null); setNotice(null) }}
              className="font-semibold text-pine hover:underline"
            >
              Create an account
            </button>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => { setMode('signin'); setError(null); setNotice(null) }}
              className="font-semibold text-pine hover:underline"
            >
              Sign in
            </button>
          </>
        )}
      </p>
      <div className="mt-6 border-t border-line pt-4 text-center">
        <p className="text-sm text-ink-soft">Want to see it work first?</p>
        <button
          type="button"
          onClick={onSampleRun}
          className="mt-1 text-sm font-semibold text-pine hover:underline"
        >
          Explore the sample reconciliation — no account needed
        </button>
      </div>
    </div>
  )
}
