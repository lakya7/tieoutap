import { useEffect, useState } from 'react'

interface HeroDemoProps {
  onSampleRun: () => void
}

const STAGES = ['Upload', 'Match', 'Explain', 'Tie out'] as const
const STAGE_MS = 3600

const MATCH_ROWS = [
  ['INV-88112', '5,214.00'],
  ['INV-88129', '12,406.00'],
  ['PAY-1104', '−8,000.00'],
  ['CRN-3021', '−1,450.00'],
  ['INV-88140', '3,975.00'],
]

const FINDINGS = [
  ['Invoice missing from your ledger', '+15,780.00'],
  ['Your payment not yet applied', '+10,000.00'],
  ['Invoice in transit (timing)', '+9,120.00'],
  ['Duplicate posting in your ledger', '−7,905.00'],
  ['Credit you haven’t claimed', '−2,760.00'],
  ['Amount keyed differently', '+234.00'],
]

function FileChip({
  name,
  kind,
  amount,
  label,
  show,
  delay,
}: {
  name: string
  kind: string
  amount: string
  label: string
  show: boolean
  delay: string
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border border-line bg-white p-3.5 shadow-[0_4px_14px_rgba(13,21,48,0.04)] transition-all duration-500 motion-reduce:transition-none ${
        show ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`}
      style={{ transitionDelay: show ? delay : '0ms' }}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-moss text-xs font-bold text-pine">
        {kind}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{name}</p>
        <p className="text-xs text-ink-faint sm:text-[13px]">{label}</p>
      </div>
      <p className="shrink-0 font-mono text-sm font-semibold text-ink">{amount}</p>
    </div>
  )
}

export function HeroDemo({ onSampleRun }: HeroDemoProps) {
  const [animate] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [stage, setStage] = useState(() => (animate ? 0 : STAGES.length - 1))
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    if (!animate) return
    const timer = setInterval(() => {
      setStage((s) => (s + 1) % STAGES.length)
    }, STAGE_MS)
    return () => clearInterval(timer)
  }, [animate, cycle])

  const selectStage = (i: number) => {
    setStage(i)
    setCycle((c) => c + 1)
  }

  return (
    <div className="w-full max-w-xl">
      <div className="glass-card rounded-2xl p-6 sm:p-7">
        {/* Stage indicator */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {STAGES.map((name, i) => (
            <button
              key={name}
              type="button"
              onClick={() => selectStage(i)}
              aria-label={`Show step ${i + 1}: ${name}`}
              aria-pressed={i === stage}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors duration-300 motion-reduce:transition-none ${
                i === stage
                  ? 'bg-pine text-white shadow-[0_4px_12px_rgba(37,99,235,0.28)]'
                  : 'bg-sky/70 text-ink-soft hover:bg-moss hover:text-pine'
              }`}
            >
              <span className="font-mono">{i + 1}</span>
              <span className="hidden sm:inline">{name}</span>
            </button>
          ))}
          <span className="ml-auto rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-mint">
            Live demo
          </span>
        </div>

        <div className="relative mt-5 h-[348px] overflow-hidden">
          {/* Stage 1: Upload */}
          <div
            aria-hidden={stage !== 0}
            inert={stage !== 0}
            className={`absolute inset-0 motion-reduce:transition-none ${
              stage === 0 ? 'opacity-100 transition-opacity duration-300' : 'pointer-events-none opacity-0'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-faint">
              Two files in
            </p>
            <div className="mt-3.5 space-y-3.5">
              <FileChip
                name="meridian_statement.pdf"
                kind="PDF"
                amount="59,165.00"
                label="Supplier statement — read by AI"
                show={stage === 0}
                delay="150ms"
              />
              <FileChip
                name="ap_open_items.csv"
                kind="CSV"
                amount="34,696.00"
                label="Your AP export — stays in your browser"
                show={stage === 0}
                delay="500ms"
              />
            </div>
            <div
              className={`mt-5 flex justify-between rounded-xl border border-amber-200 bg-amber-50 p-4 font-mono text-sm font-semibold text-amber-800 transition-all duration-500 motion-reduce:transition-none ${
                stage === 0 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
              }`}
              style={{ transitionDelay: stage === 0 ? '900ms' : '0ms' }}
            >
              <span>Difference to explain</span>
              <span>24,469.00</span>
            </div>
          </div>

          {/* Stage 2: Match */}
          <div
            aria-hidden={stage !== 1}
            inert={stage !== 1}
            className={`absolute inset-0 motion-reduce:transition-none ${
              stage === 1 ? 'opacity-100 transition-opacity duration-300' : 'pointer-events-none opacity-0'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-faint">
              Deterministic matching — no AI in the numbers
            </p>
            <div className="mt-3.5 space-y-2.5">
              {MATCH_ROWS.map(([ref, amount], i) => (
                <div
                  key={ref}
                  className={`flex items-center justify-between gap-2 whitespace-nowrap rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs transition-all duration-400 motion-reduce:transition-none sm:px-4 sm:py-2.5 sm:text-sm ${
                    stage === 1 ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0'
                  }`}
                  style={{ transitionDelay: stage === 1 ? `${150 + i * 350}ms` : '0ms' }}
                >
                  <span className="font-medium text-ink">{ref}</span>
                  <span className="text-ink-faint">{amount}</span>
                  <span
                    className={`flex items-center gap-1 font-sans font-semibold text-mint transition-opacity duration-300 motion-reduce:transition-none ${
                      stage === 1 ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{ transitionDelay: stage === 1 ? `${450 + i * 350}ms` : '0ms' }}
                  >
                    ✓ matched
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Stage 3: Explain */}
          <div
            aria-hidden={stage !== 2}
            inert={stage !== 2}
            className={`absolute inset-0 motion-reduce:transition-none ${
              stage === 2 ? 'opacity-100 transition-opacity duration-300' : 'pointer-events-none opacity-0'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-faint">
              Every difference, named in AP language
            </p>
            <div className="mt-3.5 space-y-2">
              {FINDINGS.map(([label, amount], i) => (
                <div
                  key={label}
                  className={`flex justify-between rounded-lg bg-cream/70 px-3.5 py-2 font-mono text-sm transition-all duration-400 motion-reduce:transition-none ${
                    stage === 2 ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                  }`}
                  style={{ transitionDelay: stage === 2 ? `${150 + i * 300}ms` : '0ms' }}
                >
                  <span className="min-w-0 truncate pr-4 font-sans text-ink-soft">{label}</span>
                  <span
                    className={`shrink-0 font-semibold ${amount.startsWith('+') ? 'text-pine' : 'text-ink-soft'}`}
                  >
                    {amount}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Stage 4: Tie out */}
          <div
            aria-hidden={stage !== 3}
            inert={stage !== 3}
            className={`absolute inset-0 motion-reduce:transition-none ${
              stage === 3 ? 'opacity-100 transition-opacity duration-300' : 'pointer-events-none opacity-0'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-faint">
              The bridge ties exactly
            </p>
            <dl className="mt-4 space-y-2 font-mono text-sm sm:text-[15px]">
              <div className="flex justify-between text-ink-soft">
                <dt className="font-sans">Supplier statement balance</dt>
                <dd>59,165.00</dd>
              </div>
              <div className="flex justify-between text-ink-soft">
                <dt className="font-sans">Your AP ledger balance</dt>
                <dd>34,696.00</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-semibold text-ink">
                <dt className="font-sans">Difference</dt>
                <dd>24,469.00</dd>
              </div>
              <div className="flex justify-between text-ink-faint">
                <dt className="font-sans">Explained by 6 findings</dt>
                <dd>24,469.00</dd>
              </div>
            </dl>
            <div
              className={`mt-6 rounded-xl border border-mint/25 bg-mint-soft p-4 transition-all motion-reduce:transition-none ${
                animate ? 'duration-500' : ''
              } ${stage === 3 ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
              style={{ transitionDelay: stage === 3 && animate ? '600ms' : '0ms' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-[#067647]">Unexplained</span>
                <span className="font-display text-3xl font-normal text-[#067647]">0.00</span>
              </div>
              <div aria-hidden="true" className="double-rule mt-1 text-[#067647]/50" />
            </div>
            <p
              className={`mt-3.5 text-sm text-ink-faint transition-opacity duration-500 motion-reduce:transition-none ${
                stage === 3 ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ transitionDelay: stage === 3 && animate ? '1100ms' : '0ms' }}
            >
              Deterministic: the same two files always produce this exact answer.
            </p>
          </div>
        </div>
      </div>
      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={onSampleRun}
          className="text-[15px] font-semibold text-pine transition-colors hover:text-pine-deep"
        >
          Explore this run live — real numbers, one click →
        </button>
      </div>
    </div>
  )
}
