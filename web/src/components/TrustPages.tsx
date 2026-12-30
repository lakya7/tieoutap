export type TrustPageId = 'privacy-policy' | 'terms' | 'security'

interface TrustPageProps {
  page: TrustPageId
  onHome: () => void
}

interface Block {
  heading: string
  paras: string[]
  list?: string[]
}

interface PageContent {
  title: string
  intro: string
  blocks: Block[]
}

const LAST_UPDATED = '30 December 2026'

const PAGES: Record<TrustPageId, PageContent> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    intro:
      'TieOut AP is built so that the least possible data ever reaches us. This page describes exactly what we hold, what we never see, and who processes what on our behalf.',
    blocks: [
      {
        heading: 'What never leaves your browser',
        paras: [
          'Your AP ledger export never leaves your browser, in any circumstance. Supplier statements uploaded as Excel, CSV, TSV or semicolon-delimited files never leave your browser either. Parsing, matching, classification, and every calculation run locally on your machine. We have no server that receives, stores, or could store these files.',
          'Shareable run links encode the run data into the link itself (in the URL fragment, which browsers do not send to servers). Anyone you give a link to can see that run, so share links only with people who should see the data.',
          'Saved column mappings also stay in your browser: they record only which column holds the reference, amount, and date — never the file contents — and can be deleted at any time from the mapping prompt or by clearing your browser’s site data.',
        ],
      },
      {
        heading: 'The one exception: PDF and image statements',
        paras: [
          'If you choose to upload a supplier statement as a PDF or image, that one file makes a single round trip: it is sent over an encrypted connection to our serverless endpoint, passed to Anthropic to be read into structured lines, and the extracted lines are returned to your browser. The file is not written to disk or stored by us; it exists only for the duration of the request. Reconciliation then runs locally as usual. This path is opt-in — if you export the statement to Excel or CSV instead, nothing is sent at all.',
        ],
      },
      {
        heading: 'Optional AI features and what they send',
        paras: ['Each AI feature sends the minimum needed, and only when you use it:'],
        list: [
          'AI column mapping: the header row of your file and up to three sample values per column — never the file.',
          'AI findings summary and email wording: the findings produced by the deterministic engine (references, classifications, amounts) — never your files.',
          'PDF/image reading: the statement document, as described above.',
          'Holds workbench AI read: the hold reasons, buyer comments, references, and amounts from your on-hold report — the report file itself never leaves your browser.',
          'PDF/image on-hold report reading: an on-hold report you explicitly upload as a PDF or image makes the same single round trip as a PDF statement — read into hold rows you review before loading, never stored. Spreadsheet on-hold reports never leave your browser.',
          'Proof document reading: a proof document you explicitly upload (PDF or image) makes the same single round trip as a PDF statement — read into references and quantities, never stored.',
        ],
      },
      {
        heading: 'What we hold about you',
        paras: ['If you create an account, we hold:'],
        list: [
          'Your email address and authentication data, managed by Supabase.',
          'Your subscription and payment status, managed by Stripe. We never see or store card numbers.',
          'Messages you send through the contact form (name, email, message), delivered to our inbox by Web3Forms.',
        ],
      },
      {
        heading: 'Site analytics',
        paras: [
          'The site uses two cookie-free, privacy-focused measurement services: Vercel Web Analytics counts page visits, and Umami records a handful of anonymous funnel events (for example “sample run started” or “pricing viewed”) so we can see which parts of the site are used. Neither sets cookies, tracks you across sites, or builds a personal profile. Events carry only the event name — never your files, figures, or anything you type.',
        ],
      },
      {
        heading: 'What we do not do',
        paras: [],
        list: [
          'No advertising trackers, cross-site tracking, or tracking cookies — only the cookie-free, anonymous site analytics described above.',
          'No selling or sharing of personal data.',
          'No marketing emails without your consent — account emails (confirmation, password reset) only.',
          'No connection to your ERP, and no credentials for it.',
        ],
      },
      {
        heading: 'Subprocessors',
        paras: ['We rely on the following providers to run the service:'],
        list: [
          'Vercel — hosting, serverless endpoints, and cookie-free page-view analytics.',
          'Umami — cookie-free, anonymous funnel-event analytics.',
          'Supabase — account authentication.',
          'Stripe — billing and subscriptions.',
          'Anthropic — reading PDF/image statements and wording summaries, only when you use those features.',
          'Web3Forms — contact form delivery.',
          'Hostinger — outbound account email (sent from noreply@tieoutap.com).',
        ],
      },
      {
        heading: 'Your rights and contact',
        paras: [
          'You can ask us to delete your account and the data we hold about you at any time. Email support@tieoutap.com or use the contact form on the home page and we will respond by email.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    intro:
      'These terms govern your use of TieOut AP at tieoutap.com, operated by VSQUARE SOLUTIONS (Fremont, USA). By creating an account or using the service you agree to them.',
    blocks: [
      {
        heading: 'The service',
        paras: [
          'TieOut AP reconciles supplier statements against your accounts payable ledger: it matches documents, classifies differences, and produces a bridge between the two balances, together with drafted explanations. Reconciliation runs in your browser; optional AI features are described in the Privacy Policy.',
        ],
      },
      {
        heading: 'Accounts, trial, and billing',
        paras: [
          'Sign-up is free and includes a 14-day free trial with full access — no card required. After the trial, continued use requires a paid subscription: the Solo plan is $49 per user per month and includes 25 AI statement reads (PDF/image) per month, with spreadsheet reconciliation itself unmetered. There are no automatic overage charges — after 25 AI reads in a month, spreadsheet reconciliations continue without interruption, and you can upgrade to a Team & Firm plan or contact us for higher monthly AI read volumes. Team and Firm plans are agreed individually. Billing is handled by Stripe. You can cancel at any time from the billing portal; access continues to the end of the paid period. Prices may change with notice; changes never apply retroactively to a period you have already paid for.',
        ],
      },
      {
        heading: 'Your responsibilities',
        paras: [
          'You are responsible for the files you upload and for having the right to process them. TieOut AP is a working tool for finance professionals, not an accounting, audit, or legal opinion: review the findings before acting on them. Drafted supplier emails are drafts — nothing is ever sent on your behalf.',
        ],
      },
      {
        heading: 'Acceptable use',
        paras: [],
        list: [
          'No attempts to breach, probe, or overload the service.',
          'No reselling or providing the service to third parties as your own.',
          'No use of the AI features for content unrelated to reconciliation.',
        ],
      },
      {
        heading: 'Availability and liability',
        paras: [
          'The service is provided "as is". We work to keep it available and correct, but we do not guarantee uninterrupted availability, and our total liability for any claim is limited to the amount you paid us in the twelve months before the claim. Nothing in these terms limits liability that cannot lawfully be limited.',
        ],
      },
      {
        heading: 'Changes and contact',
        paras: [
          'We may update these terms; material changes will be announced on the site or by email before they take effect. Questions — email support@tieoutap.com or use the contact form on the home page.',
        ],
      },
    ],
  },
  security: {
    title: 'Security & Data Handling',
    intro:
      'The clearest security statement we can make: for the default workflow, your files never reach us. Here are the questions finance teams ask, answered precisely.',
    blocks: [
      {
        heading: 'Do my files stay in my browser?',
        paras: [
          'Yes — by architecture, not by policy. Ledger parsing, statement parsing (Excel/CSV/TSV), matching, classification, and the balance bridge run entirely in your browser as compiled JavaScript. There is no upload step for these files: the code that would send them does not exist. This is stronger than a policy promise of encryption or deletion — the data is simply never transmitted.',
        ],
      },
      {
        heading: 'What is sent over the network, exactly?',
        paras: ['Six optional features make network requests, each sending only:'],
        list: [
          'PDF/image statement reading: the document itself, one round trip, processed in memory, never stored.',
          'AI column mapping: the header row and up to three sample values per column.',
          'AI summary and email wording: the deterministic findings (references, classifications, amounts).',
          'Holds workbench AI read: hold reasons, buyer comments, references, and amounts from your on-hold report — never the file itself.',
          'PDF/image on-hold report reading: the report document you explicitly upload, one round trip, processed in memory, never stored; you review the extracted rows before they are loaded.',
          'Proof document reading: a proof document you explicitly upload, one round trip, processed in memory, never stored.',
        ],
      },
      {
        heading: 'Can you see my data?',
        paras: [
          'For the default spreadsheet workflow, no — nothing reaches a server, so there is nothing for us to see, store, or lose. A PDF or image statement you explicitly choose to have read makes one round trip, is processed in memory, and is never written to storage. Exports (Excel, audit pack) are generated in your browser and download straight to your machine. Share links carry the run data in the link itself, in the part of the URL that browsers do not send to servers.',
        ],
      },
      {
        heading: 'How are traffic and access secured?',
        paras: [],
        list: [
          'All traffic is encrypted in transit (TLS).',
          'AI endpoints require a signed-in account; the AI provider key is held server-side and never exposed to the browser.',
          'We hold no ERP credentials and have no integration that could write to your systems.',
          'Card details are handled entirely by Stripe; we never see them.',
        ],
      },
      {
        heading: 'What do saved column mappings store — and how do I delete them?',
        paras: [
          'When you accept an AI column mapping, TieOut AP can remember it for files with the same layout. Saved mappings hold only field configuration — which of your columns contains the reference, amount, and date. They never contain statement or ledger data, they are stored only in your own browser (localStorage), and applying one makes no network request. “Forget saved mapping” on the mapping prompt, or clearing your browser’s site data, deletes them.',
        ],
      },
      {
        heading: 'Where do exception statuses and reviewer assessments live?',
        paras: [
          'Workflow statuses (Open, Investigating, Resolved, …) and reviewer assessments (confirm, reclassify, not an issue, with the recorded reason) are working notes stored only in your own browser (localStorage), keyed by run. They never reach a server, they never alter the deterministic result, and they are stamped into the Excel and audit-pack exports so the human judgement travels with the file. Clearing your browser’s site data deletes them.',
        ],
      },
      {
        heading: 'How is the maths controlled?',
        paras: [
          'The reconciliation engine is deterministic: the same two files always produce the same findings and the same bridge, with integer-cent arithmetic throughout. Uncertain matches are flagged for human confirmation rather than silently applied, and the bridge either explains the variance in full — down to 0.00 unexplained — or the tool refuses and says why. AI never produces, adjusts, or approves a number.',
        ],
      },
      {
        heading: 'How do I report a security concern?',
        paras: [
          'Email support@tieoutap.com or use the contact form on the home page and we will respond promptly by email.',
        ],
      },
    ],
  },
}

export function TrustPage({ page, onHome }: TrustPageProps) {
  const content = PAGES[page]
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={onHome}
            className="font-serif text-2xl font-medium tracking-tight text-ink hover:text-pine"
            title="Back to home page"
          >
            TieOut <span className="text-pine">AP</span>
          </button>
          <button
            type="button"
            onClick={onHome}
            className="text-sm font-semibold text-ink-soft hover:text-pine"
          >
            &larr; Home
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
          Last updated: {LAST_UPDATED}
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-ink">
          {content.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-soft">{content.intro}</p>

        <div className="mt-12 space-y-10">
          {content.blocks.map((block) => (
            <section key={block.heading} className="border-t border-line pt-6">
              <h2 className="font-serif text-xl font-medium text-ink">{block.heading}</h2>
              {block.paras.map((p) => (
                <p key={p.slice(0, 40)} className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                  {p}
                </p>
              ))}
              {block.list && (
                <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-ink-soft">
                  {block.list.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span aria-hidden="true" className="text-pine">
                        —
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-5 gap-y-2 px-6 py-6 text-xs text-ink-faint">
          <span className="font-serif text-sm text-ink-soft">
            TieOut AP — tieoutap.com · VSQUARE SOLUTIONS (Fremont, USA)
          </span>
          <a href="mailto:support@tieoutap.com" className="text-pine hover:underline">
            support@tieoutap.com
          </a>
          <a href="#privacy-policy" className="hover:text-pine">
            Privacy Policy
          </a>
          <a href="#terms" className="hover:text-pine">
            Terms
          </a>
          <a href="#security" className="hover:text-pine">
            Security
          </a>
        </div>
      </footer>
    </div>
  )
}
