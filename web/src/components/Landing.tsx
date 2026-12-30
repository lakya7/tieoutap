import { type ReactNode, useEffect, useRef } from 'react'
import statementSample from '../../../fixtures/meridian_stmt.csv?raw'
import ledgerSample from '../../../fixtures/acme_ledger.csv?raw'
import { track } from '../lib/analytics'
import { ContactSection } from './ContactSection'
import { HeroDemo } from './HeroDemo'
import { LandingNav } from './LandingNav'
import { LeadCapture } from './LeadCapture'
import { ResultsShowcase } from './ResultsShowcase'

interface LandingProps {
  onOpenApp: () => void
  onOpenHolds: () => void
  onSampleRun: () => void
}

const ERPS = ['QuickBooks', 'Xero', 'NetSuite', 'SAP', 'Oracle Fusion', 'Sage']

const STATS = [
  { value: '0.00', label: 'unexplained — the variance is explained in full or the tool refuses' },
  { value: '6 kinds', label: 'of difference, named in AP language' },
  { value: '100%', label: 'repeatable — the same two files always produce the same answer' },
  { value: 'None', label: 'ERP integration, credentials, or auto-emails' },
]

const FEATURES = [
  {
    n: '01',
    title: 'Every difference, named',
    body: 'Duplicate payments, invoices missing from your ledger, credits you haven\u2019t claimed, payments the supplier hasn\u2019t applied, amounts keyed differently, timing — sorted largest first, each with the evidence behind it.',
  },
  {
    n: '02',
    title: 'An exact bridge',
    body: 'A signed waterfall from your ledger balance to the supplier statement balance. It either ties out to the penny or the tool tells you why it refused.',
  },
  {
    n: '03',
    title: 'A drafted supplier email',
    body: 'A ready-to-send query list built from the findings. You review, edit, and send it yourself — nothing ever goes out automatically.',
  },
]

const STEPS = [
  {
    n: '01',
    title: 'Match',
    body: 'Drop in the supplier statement — PDF, scan, Excel, or CSV — and your AP export. The engine matches invoices, payments, and credits line by line, in your browser.',
  },
  {
    n: '02',
    title: 'Explain',
    body: 'Every unmatched line is classified in AP language, and the two balances are bridged exactly — 0.00 unexplained, or the tool tells you why it refused.',
  },
  {
    n: '03',
    title: 'Investigate',
    body: 'Work the exception queue largest-first. Uncertain matches are flagged for your confirmation, never quietly applied.',
  },
  {
    n: '04',
    title: 'Resolve',
    body: 'Copy the drafted supplier email, share the run with a link, and sign the statement off.',
  },
]

const AI_ITEMS = [
  {
    tag: 'Document reading',
    label: 'AI reads the paperwork',
    body: 'A PDF or scanned statement is read into lines by a vision model — then every extracted line is checked against the statement\u2019s own printed closing balance. If the lines don\u2019t add up, TieOut refuses to reconcile rather than guess.',
  },
  {
    tag: 'Schema mapping',
    label: 'AI maps messy exports',
    body: 'ERP exports name columns however they like — \u201cDoc Ref\u201d, \u201cVch No\u201d, \u201cBetrag\u201d. When headers don\u2019t match, AI maps them onto TieOut\u2019s schema from just the header row and three sample values; the file itself never leaves your browser.',
  },
  {
    tag: 'Clear prose',
    label: 'AI explains the outcome',
    body: 'After the deterministic run, AI turns the findings into a plain-English summary and a better-worded supplier email — from the findings alone, never your files. Every figure it words comes straight from the engine.',
  },
]

function downloadSample(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

function SectionHead({
  eyebrow,
  title,
  accent,
  center,
}: {
  eyebrow: string
  title: ReactNode
  accent?: string
  center?: boolean
}) {
  return (
    <div className={center ? 'mx-auto max-w-4xl text-center' : 'max-w-4xl'}>
      <p
        className={`inline-flex items-center rounded-full bg-moss px-4 py-1 text-[13px] font-bold uppercase tracking-[0.06em] text-pine ${
          center ? 'justify-center' : ''
        }`}
      >
        {eyebrow}
      </p>
      <h2 className="mt-4 font-display text-[2.5rem] font-normal leading-[1.06] tracking-[-0.01em] text-ink sm:text-[3.4rem] lg:text-[3.75rem]">
        {title}
        {accent && (
          <>
            {' '}
            <em className="italic text-pine">{accent}</em>
          </>
        )}
      </h2>
    </div>
  )
}

export function Landing({ onOpenApp, onOpenHolds, onSampleRun }: LandingProps) {
  const pricingRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const anchor = location.hash.slice(1)
    if (anchor) {
      document.getElementById(anchor)?.scrollIntoView()
    }
  }, [])

  useEffect(() => {
    const el = pricingRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          track('pricing_viewed')
          observer.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="bg-paper text-ink">
      {/* Sunlit Full-Bleed Hero (RefundTiq-inspired) */}
      <div className="hero-photo flex min-h-[760px] flex-col border-b border-line lg:min-h-[840px]">
        <header>
          <LandingNav onOpenApp={onOpenApp} onSampleRun={onSampleRun} />
        </header>

        <div className="mx-auto grid w-full max-w-[1600px] flex-1 items-start gap-10 px-6 pb-8 pt-10 lg:grid-cols-12 lg:gap-12 lg:px-14 lg:pt-16">
          <div className="lg:col-span-7 lg:pt-6">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-pine/20 bg-white/85 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.06em] text-pine shadow-xs backdrop-blur-sm">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-mint" />
              Public Beta &middot; 14-day free beta access &mdash; no card required
            </p>
            <h1 className="font-serif text-[2.85rem] font-bold leading-[1.02] tracking-[-0.02em] text-ink sm:text-[4.25rem] lg:text-[4.9rem]">
              Know exactly why your supplier balance{' '}
              <em className="italic text-pine">doesn&rsquo;t match.</em>
            </h1>
            <p className="mt-6 text-xl font-semibold text-ink/90 sm:text-[22px]">
              Match it. Explain it. Tie it out to the penny.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onSampleRun}
                className="btn-primary inline-flex items-center gap-2 px-7 py-3.5 text-base font-semibold"
              >
                Try the sample reconciliation <span aria-hidden="true">→</span>
              </button>
              <button type="button" onClick={onOpenApp} className="link-bold text-base">
                Reconcile your own statement
              </button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-2 text-[15px] font-medium text-ink-soft">
              {[
                'No ERP integration required',
                'AI reads PDF statements',
                'Your ledger never leaves your browser',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span aria-hidden="true" className="font-bold text-mint">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex min-w-0 justify-center lg:col-span-5 lg:justify-end lg:pt-40">
            <HeroDemo onSampleRun={onSampleRun} />
          </div>
        </div>

        {/* ERP compatibility strip (RefundTiq-style) */}
        <div className="mx-auto mt-auto w-full max-w-[1600px] px-6 pb-8 pt-6 text-center lg:px-14">
          <div className="flex flex-wrap justify-center gap-x-12 gap-y-3 text-base font-bold tracking-[0.02em] text-ink/80">
            {ERPS.map((erp) => (
              <span key={erp}>{erp}</span>
            ))}
          </div>
          <p className="mt-3 text-sm text-ink-soft">
            Works with standard ERP &amp; accounting spreadsheet exports (tested on Oracle Fusion &amp; SAP-style formats).{' '}
            <a href="#contact" className="font-semibold text-pine hover:underline">
              Share your export format
            </a>{' '}
            if a column needs mapping.
          </p>
        </div>
      </div>

      {/* Stats ledger strip */}
      <div className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-12">
          {STATS.map((s) => (
            <div key={s.value} className="editorial-card p-7">
              <p className="font-display text-5xl font-normal leading-none text-pine sm:text-[3.5rem]">
                {s.value}
              </p>
              <p className="mt-3.5 text-base leading-relaxed text-ink-soft">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section id="features" className="mx-auto max-w-[1600px] scroll-mt-6 px-6 py-24 lg:px-12">
        <SectionHead
          eyebrow="What you get"
          title="Everything you need to clear a"
          accent="statement"
          center
        />
        <div className="mt-14 grid gap-7 md:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.n} className="editorial-card p-8">
              <span className="step-num-serif">{f.n}</span>
              <h3 className="mt-3.5 text-xl font-bold text-ink">{f.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-ink-soft">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AI vs determinism */}
      <section id="ai" className="scroll-mt-6 border-y border-line bg-cream text-ink">
        <div className="mx-auto max-w-[1600px] px-6 py-24 lg:px-12">
          <SectionHead
            eyebrow="Where the AI stops"
            title="AI where it helps. Determinism where it"
            accent="counts."
          />
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-soft">
            AI is great at reading documents and wording explanations — and terrible at
            being right every time. So TieOut draws a hard line: AI touches the
            paperwork and the prose, never the numbers.
          </p>

          <div className="mt-12 grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="space-y-5">
              {AI_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-line bg-white p-7 border-l-[3px] border-l-pine shadow-[0_6px_22px_rgba(13,21,48,0.04)]"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-faint">
                    <span className="h-2 w-2 rounded-full bg-pine" aria-hidden="true" />
                    {item.tag}
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-ink">{item.label}</h3>
                  <p className="mt-2 text-base leading-relaxed text-ink-soft">{item.body}</p>
                </div>
              ))}
            </div>
            <div className="editorial-card p-8 sm:p-11">
              <p className="inline-flex items-center rounded-full bg-mint-soft px-3.5 py-1 text-[13px] font-bold text-[#067647]">
                And then — no AI at all
              </p>
              <h3 className="mt-4 font-display text-4xl font-normal leading-[1.08] text-ink sm:text-5xl">
                Determinism does the <em className="italic text-pine">maths.</em>
              </h3>
              <p className="mt-4 text-base leading-relaxed text-ink-soft">
                Matching, arithmetic, classification and the bridge run in a
                deterministic six-pass cascade — no model anywhere in the numbers.
                The same two files always produce the same findings and the same
                bridge.
              </p>
              <div className="mt-8 space-y-3 text-base text-ink-soft">
                <div className="flex justify-between border-t border-line pt-3.5">
                  <span>Same two files in</span>
                  <span className="font-semibold text-ink">every time</span>
                </div>
                <div className="flex justify-between border-t border-line pt-3.5">
                  <span>Same answer out</span>
                  <span className="font-semibold text-ink">every time</span>
                </div>
                <div className="mt-5 flex items-center justify-between rounded-xl border border-mint/25 bg-mint-soft px-5 py-3.5 text-[#067647]">
                  <span className="font-bold">Unexplained</span>
                  <span className="font-display text-4xl font-normal leading-none">0.00</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-6 border-b border-line bg-paper">
        <div className="mx-auto max-w-[1600px] px-6 py-24 lg:px-12">
          <SectionHead
            eyebrow="How it works"
            title="From statement to signed-off in"
            accent="4 steps"
            center
          />
          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.n} className="editorial-card p-7">
                <span className="step-num-serif">{s.n}</span>
                <h3 className="mt-3.5 text-xl font-bold text-ink">{s.title}</h3>
                <p className="mt-2.5 text-base leading-relaxed text-ink-soft">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The actual results screen */}
      <section id="results" className="scroll-mt-6 border-b border-line bg-sky/45">
        <div className="mx-auto max-w-[1600px] px-6 py-24 lg:px-12">
          <SectionHead
            eyebrow="The actual screen"
            title="This is the real output — not a"
            accent="mock-up"
          />
          <p className="mt-4 max-w-4xl text-lg leading-relaxed text-ink-soft">
            Rendered below by the same engine and the same components the app uses, from
            the sample supplier statement and AP export. Every figure is computed live on
            this page.
          </p>
          <div className="mt-10">
            <ResultsShowcase onSampleRun={onSampleRun} />
          </div>

          <div className="mt-16 border-t border-line pt-12">
            <div className="max-w-4xl">
              <p className="inline-flex items-center rounded-full bg-white px-4 py-1 text-[13px] font-bold uppercase tracking-[0.06em] text-pine shadow-xs">
                Watch a real run
              </p>
              <h3 className="mt-4 font-display text-4xl font-normal text-ink sm:text-5xl">
                From two files to a worked <em className="italic text-pine">exception queue.</em>
              </h3>
              <p className="mt-3 text-lg leading-relaxed text-ink-soft">
                A real reconciliation, recorded in the app: upload a supplier statement
                and an AP export, reconcile, and review the exceptions &mdash; each with
                its evidence, the context carried from the AP export, and the drafted
                supplier email.
              </p>
            </div>
            <video
              className="mt-8 w-full max-w-5xl rounded-2xl border border-line bg-white shadow-[0_12px_32px_rgba(13,21,48,0.08)]"
              src="/demo-run.mp4"
              poster="/demo-run-poster.jpg"
              controls
              muted
              loop
              playsInline
              autoPlay
              aria-label="Screen recording of a reconciliation run in TieOut AP"
            />
          </div>
        </div>
      </section>

      {/* Monthly workflow: batch, history, recurring */}
      <section id="monthly" className="scroll-mt-6 border-b border-line bg-paper">
        <div className="mx-auto max-w-[1600px] px-6 py-24 lg:px-12">
          <SectionHead
            eyebrow="Month after month"
            title="Built for the close that comes back"
            accent="every month"
          />
          <p className="mt-4 max-w-4xl text-lg leading-relaxed text-ink-soft">
            A statement reconciliation is rarely a one-off. TieOut treats it as the
            recurring control it is &mdash; across your whole supplier list, and across
            closes.
          </p>
          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {[
              {
                title: 'Batch runs',
                body: 'Drop in several supplier statements against one AP export. TieOut works out which supplier each statement belongs to from its document references \u2014 you only pick manually when it can\u2019t be certain \u2014 and reconciles every statement through the same deterministic engine, with a per-supplier summary of what tied out and what needs attention.',
              },
              {
                title: 'Run history',
                body: 'Your recent runs are saved in your browser \u2014 never on a server. Reopen any past reconciliation and the engine re-computes the same findings and the same bridge from the same files, so last month\u2019s answer is always one click away.',
              },
              {
                title: 'Recurring exceptions',
                body: 'An exception still open from the previous saved run is flagged: \u201cRecurring \u2014 also open on the \u2026 run\u201d. Items you resolved or accepted stay resolved. The statement stops being re-discovered from scratch every close \u2014 you see exactly what has been sitting there since last month.',
              },
            ].map((p) => (
              <div key={p.title} className="editorial-card p-8">
                <h3 className="text-xl font-bold text-ink">{p.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-ink-soft">{p.body}</p>
              </div>
            ))}
          </div>
          <div className="editorial-card mt-10 max-w-2xl p-7">
            <p className="text-xs font-bold uppercase tracking-[0.06em] text-pine">
              How it looks in the queue
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-2.5 text-base text-ink">
              <span className="font-semibold">Invoice missing from your ledger</span>
              <span className="whitespace-nowrap rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                Recurring &mdash; also open on the prior close (2026-06-30)
              </span>
            </p>
            <p className="mt-2.5 text-sm text-ink-faint">
              Carried forward automatically from your saved run history &mdash; all in your browser.
            </p>
          </div>
        </div>
      </section>

      {/* Secondary module: Invoices on hold */}
      <section id="holds" className="scroll-mt-6 border-b border-line bg-cream">
        <div className="mx-auto max-w-[1600px] px-6 py-16 lg:px-12">
          <div className="editorial-card flex flex-col justify-between gap-8 p-8 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <p className="inline-flex items-center rounded-full bg-moss px-3.5 py-1 text-xs font-bold uppercase tracking-[0.06em] text-pine">
                Optional secondary module &middot; Included
              </p>
              <h2 className="mt-3.5 font-display text-3xl font-normal leading-[1.1] text-ink sm:text-4xl">
                Also have <em className="italic text-pine">invoices on hold?</em>
              </h2>
              <p className="mt-3 text-base leading-relaxed text-ink-soft">
                Statement reconciliation is the core workflow, and TieOut AP also
                includes a separate <strong className="font-semibold text-ink">Holds Workbench</strong>{' '}
                for AP teams and buyers clearing ERP on-hold reports &mdash; grouping holds
                by supplier, drafting reason-aware supplier or internal follow-ups, and
                verifying proof documents locally in your browser.
              </p>
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={onOpenHolds}
                className="rounded-full border-2 border-pine px-6 py-3 text-base font-semibold text-pine transition-colors hover:bg-moss"
              >
                Open the holds workbench <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-[1600px] px-6 py-24 lg:px-12">
          <SectionHead
            eyebrow="Who it's for"
            title="For the teams still reconciling statements in"
            accent="spreadsheets"
          />
          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {[
              {
                title: 'Controllers',
                body: 'Who need to trust — and evidence — the number before signing a statement off, without waiting on an IT project.',
              },
              {
                title: 'AP teams',
                body: 'At 20–500-person businesses running QuickBooks, Xero, NetSuite, Sage, SAP or Oracle — anything that can export a spreadsheet works.',
              },
              {
                title: 'Accounting firms & fractional finance',
                body: 'Clearing supplier statements across many clients — each run is self-contained and shareable with a link.',
              },
            ].map((p) => (
              <div key={p.title} className="editorial-card p-8">
                <h3 className="text-xl font-bold text-ink">{p.title}</h3>
                <p className="mt-2.5 text-base leading-relaxed text-ink-soft">{p.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 border-t border-line pt-8">
            <p className="text-[13px] font-bold uppercase tracking-[0.06em] text-pine">
              When it earns its keep
            </p>
            <ul className="mt-4 grid gap-x-10 gap-y-3 text-base text-ink-soft sm:grid-cols-2">
              {[
                'Month-end close — clearing supplier statements before sign-off',
                'Duplicate prevention — catching double-entered or double-paid invoices',
                'Credit recovery — finding supplier credits never applied to your account',
                'ERP migration — proving supplier balances match before and after cutover',
                'Audit preparation — an evidence-backed pack for every reconciled statement',
                'Supplier disputes — a drafted query email built from the findings',
                'Invoices on hold — a supplier-wise queue with reason-aware request drafts',
              ].map((item) => (
                <li key={item} className="flex items-baseline gap-2.5">
                  <span aria-hidden="true" className="font-bold text-mint">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Formats & privacy */}
      <section id="privacy" className="scroll-mt-6 border-b border-line bg-cream">
        <div className="mx-auto max-w-[1600px] px-6 py-24 lg:px-12">
          <SectionHead eyebrow="No IT project" title="Your files," accent="your browser" />
          <div className="mt-12 grid gap-7 md:grid-cols-2">
            <div className="editorial-card p-8 sm:p-9">
              <h3 className="text-xl font-bold text-ink">
                No ERP integration required
              </h3>
              <p className="mt-3.5 text-base leading-relaxed text-ink-soft">
                Works with the files you already have: PDF and scanned statements (read
                for you by AI), plus Excel (.xlsx, .xls), CSV, TSV, and
                semicolon-delimited exports from any ERP or accounting system. No
                connectors, no IT project, no credentials &mdash; export, upload,
                reconcile.
              </p>
              <p className="mt-4 text-base leading-relaxed text-ink-soft">
                Each statement line needs a reference, date, type, and amount; each ledger
                line needs the supplier, reference, date, type, original amount, and open
                (remaining) amount. Column names don&rsquo;t have to match &mdash; AI maps
                them for you.
              </p>
              <p className="mt-4 text-base leading-relaxed text-ink-soft">
                Extra AP columns in your export &mdash; due dates, AP comments, hold
                reasons, payment details &mdash; are carried through into the review and
                exports as evidence.
              </p>
              <p className="mt-4 text-base text-ink-soft">
                Want to see the expected shape?{' '}
                <button
                  type="button"
                  onClick={() => downloadSample('sample_supplier_statement.csv', statementSample)}
                  className="font-semibold text-pine underline decoration-pine/40 underline-offset-2 hover:text-pine-deep"
                >
                  Download the sample statement
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => downloadSample('sample_ap_ledger_export.csv', ledgerSample)}
                  className="font-semibold text-pine underline decoration-pine/40 underline-offset-2 hover:text-pine-deep"
                >
                  the sample AP export
                </button>
                &nbsp;&mdash; the same files behind the sample run.
              </p>
            </div>
            <div className="editorial-card p-8 sm:p-9">
              <h3 className="text-xl font-bold text-ink">
                Your ledger never leaves your browser
              </h3>
              <p className="mt-3.5 text-base leading-relaxed text-ink-soft">
                Parsing, matching, and every calculation run locally on your machine.
                Your AP ledger and any Excel or CSV statement are never uploaded. A PDF
                or image statement makes one trip to the server to be read into lines,
                then is discarded &mdash; never stored. Nothing is ever written to your
                ERP or sent on your behalf.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-base">
                <a href="#security" className="link-bold">
                  Security &amp; data handling
                </a>
                <a href="#privacy-policy" className="font-semibold text-pine hover:underline">
                  Privacy Policy
                </a>
                <a href="#terms" className="font-semibold text-pine hover:underline">
                  Terms of Service
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Measured proof & trust strip */}
      <section className="mx-auto max-w-5xl px-6 py-24 text-center lg:px-12">
        <div aria-hidden="true" className="double-rule mx-auto w-20 text-pine" />
        <p className="mt-8 font-display text-4xl font-normal leading-snug text-ink sm:text-[2.75rem]">
          Built for controllers who need to trust the number: the same two files always
          produce the same findings, the same bridge, the{' '}
          <em className="italic text-pine">same email.</em>
        </p>
        <p className="mt-4 text-base text-ink-soft">
          Uncertain matches are surfaced for human review, never quietly applied.
        </p>
        <div className="editorial-card mx-auto mt-10 grid max-w-4xl gap-6 p-7 text-left sm:grid-cols-3">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-pine">
              Measured on sample run
            </p>
            <p className="mt-1.5 font-display text-3xl text-ink">&lt; 50 ms</p>
            <p className="mt-1 text-sm text-ink-soft">
              Full six-pass match, classification, and signed bridge locally in the browser.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-pine">
              Verified variance
            </p>
            <p className="mt-1.5 font-display text-3xl text-ink">$24,469.00 → 0.00</p>
            <p className="mt-1 text-sm text-ink-soft">
              6 real AP discrepancy classes explained to the penny across $59,165.00 vs $34,696.00.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-pine">
              ERP export formats tested
            </p>
            <p className="mt-1.5 font-display text-3xl text-ink">Oracle &amp; SAP</p>
            <p className="mt-1 text-sm text-ink-soft">
              Automated tests verify Oracle Fusion dates/currency and SAP FBL1N EU decimals &amp; trailing signs.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section ref={pricingRef} id="pricing" className="scroll-mt-6 border-t border-line bg-cream">
        <div className="mx-auto max-w-[1600px] px-6 py-24 lg:px-12">
          <SectionHead
            eyebrow="Public Beta & Planned Pricing"
            title="Free during beta,"
            accent="simple after"
            center
          />
          <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-pine/20 bg-white px-6 py-4 text-center shadow-xs">
            <p className="text-base font-semibold text-ink">
              <span className="mr-2 inline-block rounded-full bg-moss px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.05em] text-pine">
                Public Beta
              </span>
              New signups get 14 days of free full access (no card required) while we gather feedback from AP teams.
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              Nothing is charged automatically &mdash; need more time to test during beta? Email{' '}
              <a href="mailto:support@tieoutap.com" className="font-semibold text-pine hover:underline">
                support@tieoutap.com
              </a>{' '}
              and we&rsquo;ll extend your access.
            </p>
          </div>
          <div className="mx-auto mt-10 grid max-w-5xl gap-8 text-left md:grid-cols-2">
            {/* Solo */}
            <div className="editorial-card p-9 ring-2 ring-pine shadow-[0_14px_36px_rgba(37,99,235,0.12)]">
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-bold text-ink">Solo</span>
                <span className="rounded-full bg-moss px-3 py-1 text-xs font-semibold text-pine">
                  Planned &middot; Most popular
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <p className="font-display text-6xl font-normal text-ink">$49</p>
                <p className="text-base text-ink-soft">/ user / month</p>
              </div>
              <p className="mt-1 text-sm text-ink-faint">Per user, billed monthly. Cancel anytime.</p>
              <ul className="mt-6 divide-y divide-line text-base text-ink-soft">
                {[
                  'Unlimited reconciliations & batch runs (Excel, CSV, TSV — all in your browser)',
                  '25 AI statement reads / month (PDF & scanned statements)',
                  'No surprise overage fees — after 25 AI reads, spreadsheet runs stay unlimited; upgrade to Team & Firm anytime for higher PDF volume',
                  'AI column mapping and AI summaries (fair use)',
                  'Run history, recurring-exception tracking, drafted supplier emails',
                  'Excel exception exports, audit packs, shareable runs',
                ].map((item) => (
                  <li key={item} className="flex items-baseline gap-2.5 py-3">
                    <span aria-hidden="true" className="shrink-0 font-bold text-mint">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div aria-hidden="true" className="double-rule mt-5 text-ink/30" />
              <p className="mt-4 text-base font-bold text-pine">
                14-day free trial — no card required
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-faint">
                Full access during the trial, including AI statement reading and
                summaries — nothing is charged automatically.
              </p>
              <button
                type="button"
                onClick={onOpenApp}
                className="btn-primary mt-6 w-full px-5 py-3.5 text-base font-semibold"
              >
                Try free in Beta →
              </button>
            </div>
            {/* Team / Firm */}
            <div className="editorial-card p-9">
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-bold text-ink">Team &amp; Firm</span>
                <span className="text-sm font-semibold text-ink-faint">By agreement</span>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <p className="font-display text-6xl font-normal text-ink">Let&rsquo;s talk</p>
              </div>
              <ul className="mt-6 divide-y divide-line text-base text-ink-soft">
                {[
                  'Everything in Solo',
                  'Multiple users',
                  'Higher AI statement-read volumes',
                  'Onboarding for your statement and export formats',
                  'Priority support',
                ].map((item) => (
                  <li key={item} className="flex items-baseline gap-2.5 py-3">
                    <span aria-hidden="true" className="shrink-0 font-bold text-mint">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div aria-hidden="true" className="double-rule mt-5 text-ink/30" />
              <p className="mt-4 text-base font-bold text-pine">
                For AP teams and accounting firms
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-faint">
                Tell us how many statements you clear a month and we&rsquo;ll come
                back with a price.
              </p>
              <a
                href="#contact"
                className="mt-6 block w-full rounded-full border-2 border-pine px-5 py-3.5 text-center text-base font-semibold text-pine transition-colors hover:bg-moss"
              >
                Contact us
              </a>
            </div>
          </div>
          <p className="mx-auto mt-8 max-w-4xl text-center text-sm leading-relaxed text-ink-faint">
            Reconciliation itself runs in your browser and is never metered. The 25/month
            AI statement-read allowance covers PDF and scanned statements read server-side
            &mdash; Excel, CSV, and TSV statements don&rsquo;t count against it. There are
            no automatic overage charges; if you need more than 25 PDF reads in a month,
            switch to Team &amp; Firm or contact us to raise your monthly allowance.
          </p>
        </div>
      </section>

      {/* Design-partner lead capture */}
      <LeadCapture />

      {/* Contact */}
      <ContactSection />

      {/* Final bright CTA */}
      <section className="hero-sunlit border-t border-line">
        <div className="mx-auto max-w-5xl px-6 py-24 lg:px-12">
          <div className="editorial-card rounded-3xl px-8 py-14 text-center shadow-[0_16px_44px_rgba(13,21,48,0.08)] sm:px-14">
            <h2 className="font-display text-4xl font-normal leading-[1.08] text-ink sm:text-[3.5rem]">
              Find out why it doesn&rsquo;t match &mdash;{' '}
              <em className="italic text-pine">in minutes.</em>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
              Try the sample reconciliation immediately or upload your own statement and AP
              export. No signup required for your first run.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
              <button
                type="button"
                onClick={onOpenApp}
                className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 text-base font-semibold"
              >
                Reconcile a statement <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                onClick={onSampleRun}
                className="link-bold text-base"
              >
                See a sample run
              </button>
            </div>
          </div>
        </div>
        <footer className="border-t border-line bg-white/80">
          <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-3 px-6 py-7 text-sm text-ink-faint sm:flex-row lg:px-12">
            <div className="text-center sm:text-left">
              <span className="text-base font-bold tracking-[0.04em] text-ink">
                TIEOUT <span className="text-pine">AP</span> — tieoutap.com
              </span>
              <span className="ml-2 inline-block rounded-full bg-moss px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.05em] text-pine">
                Beta
              </span>
              <p className="mt-1 text-xs text-ink-faint">
                Built by Jay Ramavathu &middot; VSQUARE SOLUTIONS &middot; Fremont, USA
              </p>
            </div>
            <span className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="mailto:support@tieoutap.com"
                className="font-medium text-pine hover:underline"
              >
                support@tieoutap.com
              </a>
              <a href="#privacy-policy" className="font-medium text-ink-soft hover:text-pine">
                Privacy Policy
              </a>
              <a href="#terms" className="font-medium text-ink-soft hover:text-pine">
                Terms
              </a>
              <a href="#security" className="font-medium text-ink-soft hover:text-pine">
                Security
              </a>
              <a href="#contact" className="font-medium text-ink-soft hover:text-pine">
                Contact
              </a>
              <span>
                Never writes to your ERP. Holds no credentials. Sends nothing on your behalf.
              </span>
            </span>
          </div>
        </footer>
      </section>
    </div>
  )
}
