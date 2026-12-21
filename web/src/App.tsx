import { useEffect, useState } from 'react'
import statementSample from '../../fixtures/meridian_stmt.csv?raw'
import ledgerSample from '../../fixtures/acme_ledger.csv?raw'
import { AiSummary } from './components/AiSummary'
import { AuthPanel } from './components/AuthPanel'
import { BridgeView } from './components/BridgeView'
import { EmailDraft } from './components/EmailDraft'
import { ExceptionQueue } from './components/ExceptionQueue'
import { Landing } from './components/Landing'
import { SubscriptionGate } from './components/SubscriptionGate'
import { SummaryBar } from './components/SummaryBar'
import { TrustPage } from './components/TrustPages'
import type { TrustPageId } from './components/TrustPages'
import { BatchPanel } from './components/BatchPanel'
import { EMPTY_BATCH } from './lib/batch'
import type { BatchSession } from './lib/batch'
import { HoldsEntryCard } from './components/HoldsEntryCard'
import { HoldsPanel } from './components/HoldsPanel'
import { RunHistory } from './components/RunHistory'
import { UploadPanel } from './components/UploadPanel'
import { downloadAuditPackXlsx } from './lib/export'
import { recordRun } from './lib/history'
import { initAnalytics, track } from './lib/analytics'
import { deriveAsAt, deriveSupplier, executeRun } from './lib/run'
import type { Run, RunInput } from './lib/run'
import { runFromLocation, shareUrl } from './lib/share'
import { useAuth } from './lib/auth'

type Tab = 'queue' | 'bridge' | 'email'
type View = 'landing' | 'app' | TrustPageId

const TRUST_PAGES: TrustPageId[] = ['privacy-policy', 'terms', 'security']

function isTrustPage(hash: string): hash is TrustPageId {
  return (TRUST_PAGES as string[]).includes(hash)
}

function trustPageFromPath(pathname: string): TrustPageId | null {
  const clean = pathname.replace(/^\/+|\/+$/g, '').toLowerCase()
  if (clean === 'privacy' || clean === 'privacy-policy') return 'privacy-policy'
  if (clean === 'terms' || clean === 'terms-of-service') return 'terms'
  if (clean === 'security') return 'security'
  return null
}

const LANDING_ANCHORS = [
  'features',
  'ai',
  'how',
  'results',
  'monthly',
  'holds',
  'privacy',
  'pricing',
  'contact',
]

initAnalytics()

const GUEST_RUN_KEY = 'tieout-guest-run-used'

function readGuestRunUsed(): boolean {
  try {
    return localStorage.getItem(GUEST_RUN_KEY) === '1'
  } catch {
    return false
  }
}

function persistGuestRunUsed(): void {
  try {
    localStorage.setItem(GUEST_RUN_KEY, '1')
  } catch {
    // Storage unavailable — the in-memory flag still gates this tab.
  }
}

const runKeys = new WeakMap<Run, number>()
let nextRunKey = 1

function runKey(run: Run): number {
  let key = runKeys.get(run)
  if (key === undefined) {
    key = nextRunKey++
    runKeys.set(run, key)
  }
  return key
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'queue', label: 'Exception queue' },
  { id: 'bridge', label: 'Reconciliation bridge' },
  { id: 'email', label: 'Email draft' },
]

export default function App() {
  const [run, setRun] = useState<Run | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('queue')
  const [linkCopied, setLinkCopied] = useState(false)
  const [shareNotice, setShareNotice] = useState(false)
  const [view, setView] = useState<View>(() => {
    const hash = location.hash.slice(1)
    if (isTrustPage(hash)) return hash
    const fromPath = trustPageFromPath(location.pathname)
    if (fromPath) return fromPath
    return hash === '' || LANDING_ANCHORS.includes(hash) ? 'landing' : 'app'
  })
  const [guestRunUsed, setGuestRunUsed] = useState(readGuestRunUsed)
  const [showAuth, setShowAuth] = useState(false)
  const [mode, setMode] = useState<'single' | 'batch' | 'holds'>('single')
  const [batch, setBatch] = useState<BatchSession>(EMPTY_BATCH)
  const [fromBatch, setFromBatch] = useState(false)
  const { session, loading: authLoading, enabled: authEnabled, signOut } = useAuth()

  const start = (input: RunInput): boolean => {
    try {
      const next = executeRun(input)
      recordRun(next)
      track('run_completed')
      setRun(next)
      setError(null)
      setShareNotice(false)
      setTab('queue')
      history.replaceState(null, '', `#run=${shareUrl(input).split('#run=')[1]}`)
      return true
    } catch (e) {
      const detail = e instanceof Error ? e.message : String(e)
      setError(`Could not read the CSV files (${detail}). Check the column layout against the hints on each upload box.`)
      return false
    }
  }

  const startGuest = (input: RunInput, opts?: { sample?: boolean }) => {
    if (opts?.sample) {
      track('sample_run_started')
      start(input)
      return
    }
    track('own_file_run_started')
    if (readGuestRunUsed()) {
      setGuestRunUsed(true)
      return
    }
    if (start(input)) {
      persistGuestRunUsed()
      setGuestRunUsed(true)
    }
  }

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === GUEST_RUN_KEY) setGuestRunUsed(readGuestRunUsed())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      const hash = location.hash.slice(1)
      if (isTrustPage(hash)) {
        setView(hash)
        window.scrollTo(0, 0)
      } else if (hash === '' || LANDING_ANCHORS.includes(hash)) {
        setView('landing')
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    const fromUrl = runFromLocation()
    if (fromUrl.kind === 'invalid') {
      setError('The shared run link is malformed or incomplete — ask the sender to copy it again.')
    } else if (fromUrl.kind === 'run') {
      try {
        const fromLink = executeRun(fromUrl.input)
        recordRun(fromLink)
        setRun(fromLink)
      } catch {
        setError('The shared run link could not be loaded.')
      }
    }
  }, [])

  const reset = () => {
    setRun(null)
    setError(null)
    setShareNotice(false)
    setShowAuth(false)
    setFromBatch(false)
    history.replaceState(null, '', `${location.pathname}#app`)
  }

  const openBatchRun = (batchRun: Run) => {
    if (start(batchRun.input)) setFromBatch(true)
  }

  const backToBatch = () => {
    setRun(null)
    setError(null)
    setShareNotice(false)
    setFromBatch(false)
    setMode('batch')
    history.replaceState(null, '', `${location.pathname}#app`)
  }

  const openApp = () => {
    setMode('single')
    setShowAuth(false)
    setView('app')
    history.replaceState(null, '', `${location.pathname}#app`)
  }

  const openHolds = () => {
    setMode('holds')
    setShowAuth(false)
    setView('app')
    history.replaceState(null, '', `${location.pathname}#app`)
  }

  const startOwnFiles = (input: RunInput): boolean => {
    track('own_file_run_started')
    return start(input)
  }

  const sampleRun = () => {
    track('sample_run_started')
    setView('app')
    start({
      statementCsv: statementSample,
      ledgerCsv: ledgerSample,
      supplier: deriveSupplier(ledgerSample),
      asAt: deriveAsAt(statementSample),
    })
  }

  const goHome = () => {
    setView('landing')
    setRun(null)
    setError(null)
    const nextPath = trustPageFromPath(location.pathname) ? '/' : location.pathname
    history.replaceState(null, '', nextPath)
  }

  const copyLink = async () => {
    if (!run) return
    await navigator.clipboard.writeText(shareUrl(run.input))
    setLinkCopied(true)
    setShareNotice(true)
    setTimeout(() => setLinkCopied(false), 2000)
  }

  if (view === 'landing') {
    return <Landing onOpenApp={openApp} onOpenHolds={openHolds} onSampleRun={sampleRun} />
  }

  if (view !== 'app') {
    return <TrustPage page={view} onHome={goHome} />
  }

  return (
    <div className="min-h-screen bg-cream/60 text-ink">
      <header className="border-b border-line bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-y-2 px-6 py-4 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={goHome}
              className="flex items-center gap-3 text-left"
              title="Back to home page"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pine text-base font-bold text-white shadow-[0_6px_16px_rgba(37,99,235,0.28)]">
                TA
              </span>
              <span className="text-lg font-bold tracking-[0.05em] text-ink hover:text-pine">
                TIEOUT <span className="text-pine">AP</span>
              </span>
            </button>
            <span className="hidden rounded-full bg-moss px-3 py-1 text-xs font-semibold text-pine md:inline">
              Statement reconciliation
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={goHome}
              className="rounded-full px-3.5 py-2 text-[15px] font-semibold text-ink-soft transition-colors hover:bg-moss hover:text-pine"
            >
              &larr; Home
            </button>
            {authEnabled && session && (
              <>
                <span className="hidden text-[15px] text-ink-faint sm:inline">
                  {session.user.email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('single')
                    setShowAuth(false)
                    signOut()
                  }}
                  className="rounded-full border border-line bg-white px-4 py-2 text-[15px] font-medium text-ink transition-colors hover:border-pine hover:text-pine"
                >
                  Sign out
                </button>
              </>
            )}
            {run && (
              <>
              <button
                type="button"
                onClick={() => downloadAuditPackXlsx(run)}
                className="rounded-full border border-line bg-white px-4 py-2 text-[15px] font-medium text-ink transition-colors hover:border-pine hover:text-pine"
                title="Download the full run as a spreadsheet: summary, exceptions, matches, bridge, and both inputs"
              >
                Audit pack
              </button>
              <button
                type="button"
                onClick={copyLink}
                className="rounded-full border border-line bg-white px-4 py-2 text-[15px] font-medium text-ink transition-colors hover:border-pine hover:text-pine"
              >
                {linkCopied ? 'Link copied' : 'Copy run link'}
              </button>
              <button
                type="button"
                onClick={reset}
                className="btn-primary px-5 py-2 text-[15px] font-semibold"
              >
                New run
              </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-8 lg:px-10">
        {!run ? (
          authEnabled && !session ? (
            authLoading ? (
              <p className="py-16 text-center text-sm text-ink-faint">Loading…</p>
            ) : mode === 'holds' && !showAuth ? (
              <div className="space-y-4">
                <p className="rounded-2xl border border-pine/20 bg-moss/80 px-5 py-3.5 text-sm text-ink">
                  Trying the holds workbench without an account &mdash; you get one
                  free run with your own on-hold report. Nothing you upload leaves
                  your browser.{' '}
                  <button
                    type="button"
                    onClick={() => setShowAuth(true)}
                    className="font-semibold text-pine underline hover:text-pine-deep"
                  >
                    Sign in instead
                  </button>
                </p>
                <HoldsPanel
                  guest
                  onSingle={() => setMode('single')}
                  onSignIn={() => setShowAuth(true)}
                />
              </div>
            ) : guestRunUsed || showAuth ? (
              <div className="space-y-4">
                {guestRunUsed ? (
                  <p className="mx-auto max-w-md rounded-2xl border border-pine/20 bg-moss/80 px-5 py-3.5 text-center text-sm text-ink">
                    You&rsquo;ve used your free run. Create a free account to keep
                    reconciling &mdash; 14-day trial, no card needed.
                  </p>
                ) : mode === 'holds' ? (
                  <p className="mx-auto max-w-md rounded-2xl border border-pine/20 bg-moss/80 px-5 py-3.5 text-center text-sm text-ink">
                    Sign in or create an account &mdash; 14-day free trial, no card
                    &mdash; and you&rsquo;ll land straight back in the holds
                    workbench.
                  </p>
                ) : null}
                <AuthPanel onSampleRun={sampleRun} />
                <RunHistory onOpen={start} />
              </div>
            ) : (
              <div className="space-y-5">
                <p className="w-full rounded-2xl border border-pine/20 bg-moss/80 px-6 py-4 text-base text-ink">
                  Trying without an account &mdash; you get one free reconciliation
                  with your own files. Nothing you upload leaves your browser.{' '}
                  <button
                    type="button"
                    onClick={() => setShowAuth(true)}
                    className="font-semibold text-pine underline hover:text-pine-deep"
                  >
                    Sign in instead
                  </button>
                </p>
                <UploadPanel onRun={startGuest} error={error} guest onSignIn={() => setShowAuth(true)} />
                <HoldsEntryCard onOpen={openHolds} guest />
                <RunHistory onOpen={start} />
              </div>
            )
          ) : (
            <>
              <SubscriptionGate>
                {mode === 'batch' ? (
                  <BatchPanel
                    session={batch}
                    onSession={setBatch}
                    onOpen={openBatchRun}
                    onSingle={() => setMode('single')}
                  />
                ) : mode === 'holds' ? (
                  <HoldsPanel onSingle={() => setMode('single')} />
                ) : (
                  <>
                    <UploadPanel onRun={startOwnFiles} error={error} />
                    <p className="mt-3 flex w-full flex-wrap justify-end gap-x-6 gap-y-1">
                      <button
                        type="button"
                        onClick={() => setMode('batch')}
                        className="text-[15px] text-ink-faint underline decoration-dotted underline-offset-4 hover:text-pine"
                      >
                        Several suppliers to reconcile? Switch to batch mode &rarr;
                      </button>
                    </p>
                    <HoldsEntryCard onOpen={() => setMode('holds')} />
                  </>
                )}
              </SubscriptionGate>
              {mode === 'single' && <RunHistory onOpen={start} />}
            </>
          )
        ) : (
          <div className="space-y-6">
            {fromBatch && (
              <p>
                <button
                  type="button"
                  onClick={backToBatch}
                  className="text-sm font-semibold text-ink-soft hover:text-pine"
                >
                  &larr; Back to batch summary
                </button>
              </p>
            )}
            {shareNotice && (
              <p className="flex items-baseline justify-between gap-4 border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-700">
                <span>
                  Link copied. The link itself carries this run&rsquo;s data &mdash;
                  encoded, not encrypted &mdash; so anyone who has the link can open
                  the run. Share it only with people who should see these figures.
                </span>
                <button
                  type="button"
                  onClick={() => setShareNotice(false)}
                  className="shrink-0 font-semibold underline hover:text-ink"
                >
                  Dismiss
                </button>
              </p>
            )}
            <SummaryBar run={run} />
            {(!authEnabled || session) && <AiSummary key={runKey(run)} run={run} />}
            <nav className="flex gap-1.5 rounded-full border border-line bg-white p-1.5 shadow-xs">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    tab === t.id
                      ? 'btn-primary'
                      : 'text-ink-soft hover:bg-moss/70 hover:text-pine'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
            {tab === 'queue' && <ExceptionQueue run={run} />}
            {tab === 'bridge' && <BridgeView bridge={run.result.bridge} />}
            {tab === 'email' && <EmailDraft run={run} />}
          </div>
        )}
      </main>

      <footer className="mx-auto max-w-[1400px] px-6 pb-8 text-sm text-ink-faint lg:px-10">
        TieOut AP never writes to your ERP, holds no credentials, and sends nothing on
        your behalf. Reconciliation and hold processing run entirely in your browser.
      </footer>
    </div>
  )
}
