/**
 * Fotografa le schermate dei flow di /flow con Playwright.
 *
 *   npm run build && npx vite preview --port 4179
 *   node scripts/flows.cjs            (oppure: node scripts/flows.cjs http://localhost:5173)
 *
 * Scrive public/flows/<flow>-<step>.jpg e src/features/flow/hotspots.json
 * (dove si tocca, in percentuale della schermata). Gli id devono restare
 * allineati a src/features/flow/flows.ts.
 */
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const U = process.argv[2] || 'http://localhost:4179'
const ONLY = process.argv[3] // facoltativo: rifà un solo flow
const ROOT = path.join(__dirname, '..')
const OUT = path.join(ROOT, 'public/flows')
const HOT = path.join(ROOT, 'src/features/flow/hotspots.json')
const W = 390
const H = 844

fs.mkdirSync(OUT, { recursive: true })
const hotspots = ONLY && fs.existsSync(HOT) ? JSON.parse(fs.readFileSync(HOT, 'utf8')) : {}
const errors = []

async function run(browser, flowId, time, fn) {
  if (ONLY && ONLY !== flowId) return
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, timezoneId: 'Europe/Rome', locale: 'it-IT' })
  ctx.setDefaultTimeout(6000)
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errors.push(`${flowId}: ${e.message}`))
  await p.clock.install({ time: new Date(time + '+01:00') })
  await p.clock.resume()
  // il pulsante del pannello demo non fa parte dell'app vera: lo nascondiamo nelle foto
  await p.addInitScript(() => {
    const css = '[aria-label="Apri il pannello demo"]{visibility:hidden!important} *{caret-color:transparent!important}'
    document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s) })
  })
  await p.goto(U + '/')
  await p.evaluate(() => localStorage.clear())
  await p.goto(U + '/')

  const showDemo = async () => p.addStyleTag({ content: '[aria-label="Apri il pannello demo"]{visibility:visible!important}' })
  const clearBanners = async () => {
    for (let i = 0; i < 8; i++) {
      const c = p.locator('div.fixed[role=status] button[aria-label=Chiudi]')
      if (!(await c.count())) break
      await c.first().click()
      await p.waitForTimeout(150)
    }
  }
  /** Fa scattare un evento dal pannello demo (non fotografato). */
  const demo = async (label) => {
    await clearBanners(); await showDemo()
    await p.getByLabel('Apri il pannello demo').click()
    await p.getByRole('button', { name: label }).click()
    await p.waitForTimeout(900)
    await p.addStyleTag({ content: '[aria-label="Apri il pannello demo"]{visibility:hidden!important}' })
  }
  /** Cambia ruolo dal pannello demo, senza ricaricare (chiamate e timer restano). */
  const role = async (name) => {
    await clearBanners(); await showDemo()
    await p.getByLabel('Apri il pannello demo').click()
    await p.getByRole('button', { name }).click()
    await p.waitForTimeout(400)
    await p.addStyleTag({ content: '[aria-label="Apri il pannello demo"]{visibility:hidden!important}' })
  }
  /** Foto della schermata; se c'è `tap`, segna dove si tocca e poi lo tocca. */
  const shot = async (stepId, tap, { click = true, wait = 500 } = {}) => {
    if (tap) await tap.first().evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await p.waitForTimeout(wait)
    const id = `${flowId}-${stepId}`
    await p.screenshot({ path: path.join(OUT, id + '.jpg'), type: 'jpeg', quality: 82 })
    if (tap) {
      const b = await tap.first().boundingBox()
      if (b) hotspots[id] = { x: +(b.x / W * 100).toFixed(2), y: +(b.y / H * 100).toFixed(2), w: +(b.width / W * 100).toFixed(2), h: +(b.height / H * 100).toFixed(2) }
      if (click) await tap.first().click()
    }
    console.log('  ·', id)
  }

  console.log(flowId)
  try {
    await fn({ p, shot, demo, role, clearBanners })
  } catch (e) {
    errors.push(`${flowId}: ${e.message.split('\n')[0]}`)
  }
  await ctx.close()
}

const banner = (p) => p.locator('div.fixed[role=status]').first()

;(async () => {
  const b = await chromium.launch()

  // 1 · Primo accesso
  await run(b, 'onboarding', '2026-12-07T08:40:00', async ({ p, shot }) => {
    const next = p.getByRole('button', { name: 'Avanti' })
    await shot('ruolo', p.getByRole('button', { name: /Primo accesso/ }))
    await shot('account', next)
    await shot('persona', next)
    await shot('qr', p.getByRole('button', { name: 'Simula scansione' }))
    await next.click()
    await shot('consenso', p.getByRole('button', { name: 'Sono d’accordo' }))
    await next.click()
    await shot('modalita', next)
    await shot('contatti', next)
    await shot('orario', next)
    await shot('farmaci', next)
    await shot('attiva', p.getByRole('button', { name: 'Vai alla cerchia' }))
    await shot('stato')
  })

  // 2 · Accesso e buongiorno di Maria
  await run(b, 'buongiorno', '2026-12-07T09:00:00', async ({ p, shot, demo }) => {
    await shot('ruolo', p.getByRole('button', { name: /Maria/ }))
    await demo(/Promemoria buongiorno/)
    await shot('notifica', banner(p).getByRole('button', { name: 'Sto bene' }))
    await shot('conferma', p.getByRole('link', { name: 'Torna alla home' }))
    await shot('home-fatto')
  })
  await run(b, 'buongiorno', '2026-12-07T09:00:00', async ({ p, shot }) => {
    await p.goto(U + '/anziano')
    await shot('home', p.getByRole('link', { name: /Non sto bene/ }).or(p.getByRole('button', { name: /Non sto bene/ })))
    await shot('chiamare', p.getByRole('button', { name: /chiamatemi/i }))
    await shot('chiamata-chiesta')
  })

  // 3 · Cosa condivido
  await run(b, 'condivido', '2026-12-07T11:00:00', async ({ p, shot }) => {
    await p.goto(U + '/anziano')
    await shot('home', p.getByRole('link', { name: /Cosa condivido/ }))
    await shot('cosa', p.getByRole('switch', { name: 'I farmaci' }))
    await shot('con-chi', p.getByRole('radiogroup', { name: 'Cosa vede Paolo' }).getByRole('radio', { name: 'Solo avvisi' }))
    await shot('pausa', p.getByRole('button', { name: 'Tra 3 giorni' }))
    await p.getByRole('button', { name: 'Rivedi le modifiche' }).click()
    await shot('riepilogo', p.getByRole('button', { name: 'Conferma' }))
    await shot('fatto')
  })
  await run(b, 'condivido', '2026-12-07T11:00:00', async ({ p, shot, role }) => {
    await p.goto(U + '/anziano/impostazioni')
    // modalità assistita, scelta insieme all'inizio
    await p.addStyleTag({ content: '[aria-label="Apri il pannello demo"]{visibility:visible!important}' })
    await p.getByLabel('Apri il pannello demo').click()
    await p.getByRole('radio', { name: 'Assistita' }).click()
    await p.getByRole('button', { name: 'Chiudi', exact: true }).first().click()
    await p.addStyleTag({ content: '[aria-label="Apri il pannello demo"]{visibility:hidden!important}' })
    await p.waitForTimeout(400)
    await shot('assistita', p.getByRole('link', { name: /Orario del buongiorno/ }))
    await p.getByRole('radio', { name: '9:30' }).click()
    await shot('assistita-orario', p.getByRole('button', { name: 'Rivedi le modifiche' }))
    await shot('assistita-riepilogo', p.getByRole('button', { name: 'Chiedi a Giulia' }))
    await shot('assistita-chiesto')
    await p.goto(U + '/caregiver/cerchia')
    await shot('giulia-richiesta', p.getByRole('button', { name: 'Conferma' }))
    await role(/^Maria/)
    await p.goto(U + '/anziano/impostazioni')
    await p.waitForTimeout(600)
    await shot('maria-ok', p.getByRole('link', { name: /Orario del buongiorno/ }), { click: false })
  })

  // 4 · Buongiorno mancato
  await run(b, 'mancato', '2026-12-07T09:40:00', async ({ p, shot, demo }) => {
    await p.goto(U + '/caregiver')
    await demo(/Buongiorno mancato/)
    await shot('notifica', banner(p).locator('button').first())
    await shot('avviso', p.getByRole('button', { name: 'Chiama la mamma' }))
    await shot('chiamata', p.getByLabel('Chiudi la chiamata'), { wait: 3800 })
    await shot('esito', p.getByRole('button', { name: /Vado io/ }))
    await shot('preso', p.getByRole('button', { name: /Tutto a posto, chiudi/ }))
    await shot('chiuso')
  })

  // 5 · La catena fino ad Anna, senza app
  await run(b, 'catena', '2026-12-07T09:40:00', async ({ p, shot, demo, role, clearBanners }) => {
    await p.goto(U + '/caregiver')
    await demo(/Buongiorno mancato/)
    await p.locator('div.fixed[role=status] button').first().click()
    await p.waitForTimeout(500)
    await shot('giulia', p.getByRole('button', { name: /Avvisa Paolo/ }))
    await p.waitForTimeout(400)
    await shot('paolo', p.getByText(/avvisiamo Anna/), { click: false })
    await p.waitForTimeout(9000)
    await role(/^Anna/)
    await p.waitForTimeout(600)
    await clearBanners()
    await shot('sms', p.locator('a[href^="/r/"]'))
    await shot('pagina', p.getByRole('button', { name: 'Vado' }))
    await shot('istruzioni', p.getByRole('button', { name: 'Sono qui' }))
    await shot('sono-qui', p.getByRole('button', { name: 'Tutto a posto' }))
    await shot('grazie')
  })
  await run(b, 'catena', '2026-12-07T09:40:00', async ({ p, shot, demo, clearBanners }) => {
    await p.goto(U + '/sms')
    await demo(/SMS ad Anna/)
    await clearBanners()
    await p.locator('a[href^="/r/"]').first().click()
    await shot('pagina-b', p.getByRole('button', { name: 'Non posso' }))
    await shot('non-posso')
  })

  // 6 · SOS
  await run(b, 'sos', '2026-12-07T16:10:00', async ({ p, shot, role }) => {
    await p.goto(U + '/anziano')
    await shot('home', p.getByRole('link', { name: /SOS/ }))
    const hold = p.getByRole('button', { name: /Tieni premuto per/ })
    await shot('tieni', hold, { click: false })
    const box = await hold.boundingBox()
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await p.mouse.down(); await p.waitForTimeout(3400); await p.mouse.up()
    await shot('inviato')
    await role(/^Giulia/)
    await p.goto(U + '/caregiver')
    await shot('giulia', p.getByRole('link', { name: /SOS attivo/ }))
    await shot('sos-attivo', p.getByRole('button', { name: 'Vado io' }))
    await shot('preso')
    await role(/^Maria/)
    await p.goto(U + '/anziano/sos')
    await shot('aiuto')
  })

  // 7 · Il turno di Elena
  await run(b, 'turno', '2026-12-07T09:05:00', async ({ p, shot }) => {
    await p.goto(U + '/esterno')
    await shot('turno', p.getByRole('button', { name: 'Sono qui, inizio il turno' }))
    await shot('in-corso', p.getByRole('link', { name: /Maria/ }).last())
    await shot('maria', p.getByRole('button', { name: /Confermo che l’ha presa/ }))
    await p.getByRole('link', { name: 'Turno' }).click()
    await shot('fine', p.getByRole('button', { name: 'Fine turno' }))
    await p.getByRole('button', { name: 'Ha mangiato bene' }).click()
    await shot('consegna', p.getByRole('button', { name: 'Chiudi il turno' }))
    await shot('concluso')
  })
  await run(b, 'turno', '2026-12-07T10:20:00', async ({ p, shot }) => {
    await p.goto(U + '/esterno')
    await p.getByRole('button', { name: 'Sono qui, inizio il turno' }).click()
    await shot('problema', p.getByRole('button', { name: 'Segnala un problema' }))
    await p.locator('#problema').fill('Il rubinetto della cucina perde un po’.')
    await shot('problema-scrivi', p.getByRole('dialog').getByRole('button', { name: 'Invia' }))
    await shot('problema-inviato', p.getByText(/Giulia è stata avvisata/), { click: false })
  })

  // 8 · Costruire la cerchia
  await run(b, 'cerchia', '2026-12-07T15:00:00', async ({ p, shot }) => {
    await p.goto(U + '/caregiver')
    await shot('stato', p.getByRole('link', { name: 'Cerchia' }))
    await shot('cerchia', p.getByRole('button', { name: 'Sposta Anna più su' }))
    await shot('ordine', p.getByRole('button', { name: 'Invita un contatto' }))
    await shot('tipo', p.getByRole('button', { name: /Senza app/ }))
    await p.getByLabel('Nome').fill('Franca')
    await p.getByLabel('Chi è per Maria').fill('amica del piano di sopra')
    await shot('dati', p.getByRole('button', { name: 'Invia l’invito' }))
    await shot('inviato', p.getByRole('button', { name: 'Va bene' }))
    await shot('nuova', p.locator('#contatti ~ ol li').last(), { click: false })
  })

  await b.close()
  fs.writeFileSync(HOT, JSON.stringify(hotspots, null, 2) + '\n')
  console.log(errors.length ? 'ERRORI\n' + errors.join('\n') : 'nessun errore')
  process.exit(errors.length ? 1 : 0)
})()
