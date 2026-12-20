interface HeroDemoProps {
  onSampleRun: () => void
}

const HERO_CARDS = [
  {
    group: 'Difference found:',
    title: 'INV-90412 · Missing from ledger',
    meta: 'Meridian Ind Supplies · Statement only',
    amount: '+15,780.00',
    status: 'Flagged',
    dotClass: 'bg-red-600',
    statusClass: 'text-red-600',
  },
  {
    group: 'Email drafted:',
    title: 'PAY-1104 · Unapplied payment',
    meta: 'Meridian Ind Supplies · Ready to review',
    amount: '+10,000.00',
    status: 'Draft ready',
    dotClass: 'bg-pine',
    statusClass: 'text-pine',
  },
  {
    group: 'Tied out:',
    title: '6 findings · Exact bridge',
    meta: '59,165.00 stmt ↔ 34,696.00 ledger',
    amount: '0.00',
    status: 'Unexplained',
    dotClass: 'bg-mint',
    statusClass: 'text-mint',
  },
] as const

export function HeroDemo({ onSampleRun }: HeroDemoProps) {
  return (
    <div className="w-full max-w-[440px] space-y-3.5">
      {HERO_CARDS.map((card) => (
        <div key={card.group}>
          <span className="mb-1.5 inline-block rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink shadow-[0_2px_8px_rgba(13,21,48,0.1)]">
            {card.group}
          </span>
          <button
            type="button"
            onClick={onSampleRun}
            className="flex w-full items-center gap-3.5 rounded-2xl bg-white/90 px-4 py-3.5 text-left shadow-[0_12px_32px_rgba(13,21,48,0.13)] backdrop-blur-md transition-transform duration-150 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${card.dotClass}`}
            />
            <span className="min-w-0 flex-1">
              <strong className="block truncate text-[15px] font-bold text-ink">
                {card.title}
              </strong>
              <span className="mt-0.5 block truncate text-xs text-ink-soft">
                {card.meta}
              </span>
            </span>
            <span className="shrink-0 text-right">
              <strong className="block font-mono text-[15px] font-bold text-ink">
                {card.amount}
              </strong>
              <span className={`mt-0.5 block text-xs font-semibold ${card.statusClass}`}>
                {card.status}
              </span>
            </span>
          </button>
        </div>
      ))}
      <div className="pt-1 text-right">
        <button
          type="button"
          onClick={onSampleRun}
          className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3.5 py-1.5 text-sm font-semibold text-pine shadow-[0_4px_14px_rgba(13,21,48,0.1)] backdrop-blur-sm transition-colors hover:bg-white hover:text-pine-deep"
        >
          Explore this run live — real numbers, one click →
        </button>
      </div>
    </div>
  )
}
