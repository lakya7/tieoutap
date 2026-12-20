export function HoldsEntryCard({ onOpen, guest = false }: { onOpen: () => void; guest?: boolean }) {
  return (
    <div className="editorial-card mt-6 w-full border-l-[3px] border-l-pine p-7 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="inline-flex items-center rounded-full bg-moss px-3.5 py-1 text-xs font-bold uppercase tracking-[0.06em] text-pine">
            For buyers &amp; AP
          </p>
          <h3 className="mt-2.5 font-display text-3xl font-normal text-ink">
            Invoices on hold in your <em className="italic text-pine">ERP?</em>
          </h3>
          <p className="mt-2 text-base leading-relaxed text-ink-soft">
            Upload your Invoices On Hold report &mdash; TieOut reads each hold
            reason and comment, groups the queue supplier-wise, and drafts the
            supplier request or internal action for you to review. Nothing is
            sent automatically.
            {guest && ' Try one run free \u2014 no account needed.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpen}
          className="btn-primary inline-flex items-center gap-2 px-6 py-3 text-[15px] font-semibold"
        >
          Open the holds workbench <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  )
}
