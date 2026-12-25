import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

if (!process.argv[2]) {
  throw new Error('Usage: node web/demo/record-demo.mjs <output-directory> [local-app-url]')
}
const output = resolve(process.argv[2])
const app = new URL(process.argv[3] ?? 'http://127.0.0.1:5174/')
if (app.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(app.hostname)) {
  throw new Error('Record only against a local Vite server.')
}

const fixture = (name) => fileURLToPath(new URL(`../../fixtures/${name}`, import.meta.url))
const { chromium } = createRequire(join(output, 'package.json'))('playwright')
const readWorkbook = createRequire(import.meta.url)('xlsx').readFile
const viewport = { width: 1280, height: 720 }
const mp4 = join(output, 'tieout-ap-walkthrough.mp4')
const rawDir = await mkdtemp(join(output, 'capture-'))
const chapters = []
let browser

try {
  const executablePath = process.env.DEMO_CHROME_PATH
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' })
  const context = await browser.newContext({
    viewport,
    acceptDownloads: true,
    recordVideo: { dir: rawDir, size: viewport },
  })
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url())
    const localAsset = url.origin === app.origin && !url.pathname.startsWith('/api/')
    const fontAsset = ['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)
    return route.request().method() === 'GET' && (localAsset || fontAsset)
      ? route.continue()
      : route.abort()
  })

  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const video = page.video()
  const start = performance.now()
  const hold = (seconds) => page.waitForTimeout(seconds * 1000)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const text = (value) => page.getByText(value, { exact: true })
  const frame = (locator, top = 30) => locator.evaluate((el, inset) => {
    window.scrollBy({ top: el.getBoundingClientRect().top - inset, behavior: 'instant' })
  }, top)

  const caption = async (title, body, chapter = false) => {
    if (chapter) chapters.push({ title, seconds: Math.round((performance.now() - start) / 1000) })
    await page.evaluate(({ title, body }) => {
      let banner = document.getElementById('walkthrough-caption')
      if (!banner) {
        banner = document.createElement('aside')
        banner.id = 'walkthrough-caption'
        banner.setAttribute('aria-hidden', 'true')
        banner.style.cssText = `
          position:fixed; inset:auto 0 0; z-index:99999; pointer-events:none;
          color:#f5f9fa; background:#000856; border-top:2px solid #1f65d6;
          padding:11px max(26px, calc((100vw - 976px)/2)) 14px;
          font:500 18px/1.4 system-ui,sans-serif;`
        document.body.append(banner)
        document.body.style.paddingBottom = '106px'
        const heading = document.createElement('div')
        heading.style.cssText = 'color:#9cdbf5; font-size:13px; letter-spacing:.12em; text-transform:uppercase; font-weight:700; margin-bottom:4px;'
        banner.append(heading, document.createElement('div'))
      }
      banner.children[0].textContent = `TieOut AP  /  ${title}`
      banner.children[1].textContent = body
    }, { title, body })
  }

  const point = async (locator) => {
    await locator.scrollIntoViewIfNeeded()
    const box = await locator.boundingBox()
    assert.ok(box, 'The recorded control must be visible')
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    await page.mouse.move(x, y, { steps: 12 })
    await page.evaluate(({ x, y }) => {
      let cursor = document.getElementById('walkthrough-cursor')
      if (!cursor) {
        cursor = document.createElement('div')
        cursor.id = 'walkthrough-cursor'
        cursor.setAttribute('aria-hidden', 'true')
        cursor.style.cssText = `
          position:fixed; width:22px; height:22px; z-index:99998; border-radius:50%;
          border:2px solid #9cdbf5; box-shadow:0 0 0 2px #000856;
          transform:translate(-50%,-50%); pointer-events:none;`
        document.body.append(cursor)
      }
      cursor.style.left = `${x}px`
      cursor.style.top = `${y}px`
      cursor.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], {
        duration: 1500,
        fill: 'forwards',
      })
    }, { x, y })
    await hold(0.55)
  }

  const click = async (locator) => {
    await point(locator)
    await locator.click()
  }
  const upload = async (control, name) => {
    await point(control)
    await control.locator('input[type=file]').setInputFiles(fixture(name))
  }
  const still = (name) => page.screenshot({ path: join(output, `${name}.png`) })

  await page.goto(app.href)
  const reconcileOwn = button('Reconcile your own statement')
  await reconcileOwn.waitFor()
  await caption('From mismatch to explanation',
    'When a supplier statement and your AP ledger disagree, TieOut AP shows which invoices match and what you still need to investigate. This walkthrough uses sample files.', true)
  await hold(12)
  await click(reconcileOwn)
  await page.getByText(/Trying without an account/).waitFor()

  await caption('Upload the two files',
    'Start with the supplier statement and your ERP’s AP open-items export. Here we use two CSVs: a statement from Meridian and the buyer’s ledger.', true)
  const statement = page.getByRole('button', { name: /^Supplier statement \(/ })
  const ledger = page.getByRole('button', { name: /^AP open-items export \(/ })
  await hold(5)
  await upload(statement, 'meridian_stmt.csv')
  await text('meridian_stmt.csv').waitFor()
  await hold(4)
  await upload(ledger, 'acme_ledger.csv')
  await text('acme_ledger.csv').waitFor()
  const asAt = page.getByLabel('Statement as-at date')
  await asAt.fill('2026-07-31')
  await asAt.blur()
  await frame(page.getByRole('heading', { name: 'Start a reconciliation run' }))
  await caption('Upload the two files',
    'Confirm the supplier and statement date, then reconcile. These spreadsheet files are processed in the browser; there’s no ERP integration to set up.')
  await hold(2)
  await still('01-upload')
  await hold(8)
  await click(button('Reconcile'))

  await text('Variance fully explained').waitFor()
  await text('59,165.00').waitFor()
  await text('34,696.00').waitFor()
  await page.evaluate(() => window.scrollTo(0, 0))
  await caption('Review the results',
    'The statement says $59,165. The ledger says $34,696. TieOut AP explains the $24,469 difference, but there are still six exceptions for AP to review.', true)
  await hold(12)
  await caption('Review the results',
    'Work through the exception queue instead of comparing rows by hand. Open the partial payment to see the statement and ledger lines behind the finding.')
  await hold(7)
  const partial = page.getByRole('row', { name: /^E-002 Partial payment applied/ })
  await click(partial.getByText('Partial payment applied', { exact: true }))
  await frame(partial)
  await text('What was found').waitFor()
  await text('Ledger lines').waitFor()
  await page.getByLabel('Status of exception E-002').selectOption('investigating')
  assert.equal(await page.getByLabel('Status of exception E-002').inputValue(), 'investigating')
  await caption('Review the results',
    'Invoice 88367 shows $12,450 on the statement but only $2,450 open in AP. The $10,000 difference is a part payment. Mark the item Investigating to track the follow-up.')
  await hold(2)
  await still('02-exception-evidence')
  await hold(12)

  const bridge = button('Reconciliation bridge')
  await frame(bridge, 100)
  await click(bridge)
  await page.getByText(/AP ledger open 34,696.00/).waitFor()
  await caption('Tie out the balances',
    'The waterfall starts at the ledger balance, subtracts the duplicate and unapplied credit, then adds the missing invoice, amount difference, part payment and timing item.', true)
  await frame(bridge, 26)
  await hold(12)
  await page.getByRole('cell', { name: 'Unexplained variance', exact: true }).waitFor()
  await caption('Tie out the balances',
    'The adjustments bring the ledger to $59,165, matching the statement. The unexplained balance is $0. That explains the difference; it doesn’t approve the invoices for payment.')
  await still('03-reconciliation-bridge')
  await hold(11)

  await page.evaluate(() => window.scrollTo(0, 0))
  await caption('Export the audit pack',
    'Download the Excel audit pack to keep the summary, exceptions, matched lines, balance bridge and the two inputs in a single workbook.', true)
  await hold(5)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    click(button('Audit pack')),
  ])
  const workbook = join(output, download.suggestedFilename())
  await download.saveAs(workbook)
  assert.deepEqual(readWorkbook(workbook).SheetNames, [
    'Summary', 'Exceptions', 'Matches', 'Bridge', 'Statement input', 'Ledger input', 'Read Me',
  ])
  await caption('Export the audit pack',
    'Excel workbook downloaded. The Matches sheet records the pairings; the Exceptions sheet carries the review status for your month-end handoff.')
  await hold(10)

  await button('← Home').click()
  await button('Open the holds workbench').click()
  await page.getByText(/Trying the holds workbench without an account/).waitFor()
  await page.evaluate(() => window.scrollTo(0, 0))
  await caption('Review invoices on hold',
    'The holds workbench is a separate workflow. Upload an ERP on-hold report to group invoices by supplier, age and hold reason.', true)
  await hold(5)
  await page.getByLabel('Upload on-hold report').setInputFiles(fixture('onhold_sample.csv'))
  await text('Hold aging').waitFor()
  await still('04-hold-workbench')
  await hold(7)
  const meridian = page.getByRole('button', { name: /^Meridian Industrial Supply/ })
  await click(meridian)
  const draft = text('Supplier email draft — review before sending')
  await frame(draft, 96)
  await caption('Review invoices on hold',
    'Open a supplier to see the suggested follow-up. AP reviews the draft before sending it and decides whether to release a hold in the ERP. TieOut AP does neither automatically.')
  await hold(13)

  await button('← Home').click()
  await page.evaluate(() => window.scrollTo(0, 0))
  await reconcileOwn.waitFor()
  await caption('Try it with sample data',
    'Visit tieoutap.com and choose “Try the sample reconciliation” to explore these results yourself. No sign-up is needed for the sample.', true)
  await hold(10)

  await context.close()
  const raw = await video.path()
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-an', '-c:v', 'libx264',
    '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4,
  ], { stdio: 'inherit' })
  await writeFile(join(output, 'chapters.json'), `${JSON.stringify(chapters, null, 2)}\n`)
  console.log(`Recorded ${mp4}`)
  console.log(`Verified audit pack: ${download.suggestedFilename()} (7 worksheets)`)
} finally {
  await browser?.close()
  await rm(rawDir, { recursive: true, force: true })
}
