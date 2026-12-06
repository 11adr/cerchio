import { ArrowRight, Download, Printer } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../../components/Logo'
import { withBase } from '../../lib/base'
import { flows, whoLabel, type Who } from './data'
import { exportSvg, UserFlow } from './UserFlow'
import { roles, tree } from './userflow'

/** Colori per persona: gli stessi della scelta del ruolo. */
export const tone: Record<Who, { dot: string; chip: string }> = {
  anziano: { dot: 'bg-primary', chip: 'bg-accent-50 text-primary border-accent-100' },
  caregiver: { dot: 'bg-sage', chip: 'bg-sage-soft text-sage-ink border-sage/15' },
  esterno: { dot: 'bg-amber', chip: 'bg-amber-soft text-amber border-amber/15' },
  sms: { dot: 'bg-ink-soft', chip: 'bg-surface-2 text-ink border-line' },
  sistema: { dot: 'bg-ink', chip: 'bg-surface text-ink-soft border-line' },
}

const SVG_ID = 'cerchio-userflow'

const download = (name: string, href: string) => {
  const a = document.createElement('a')
  a.href = href
  a.download = name
  a.click()
}

/**
 * /sitemap: user flow di Cerchio da sinistra a destra, poi i flussi chiave passo per passo.
 * Fuori dalla cornice del telefono. Si esporta in SVG/PNG e si stampa in PDF.
 */
export function Sitemap() {
  const [only, setOnly] = useState<string | undefined>()
  const root = useMemo(() => tree(only), [only])

  useEffect(() => {
    document.title = 'Cerchio · User flow'
    return () => { document.title = 'Cerchio' }
  }, [])

  const fileBase = `cerchio-userflow${only ? '-' + only.split(' ')[0].toLowerCase() : ''}`
  const saveSvg = () => {
    const s = exportSvg(SVG_ID)
    if (s) download(`${fileBase}.svg`, URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })))
  }
  const savePng = () => {
    const s = exportSvg(SVG_ID)
    if (!s) return
    const img = new Image()
    img.onload = () => {
      const k = 2
      const c = document.createElement('canvas')
      c.width = img.width * k
      c.height = img.height * k
      const g = c.getContext('2d')!
      g.scale(k, k)
      g.drawImage(img, 0, 0)
      download(`${fileBase}.png`, c.toDataURL('image/png'))
    }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
  }

  const chip = (on: boolean) => `rounded-full px-3.5 py-1.5 text-sm font-bold border transition ${on ? 'bg-ink text-white border-ink' : 'bg-surface border-line hover:border-primary-tint'}`

  return (
    <div className="min-h-screen bg-bg text-ink text-[15px] print:bg-white">
      <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 sm:py-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <h1 className="text-2xl font-black leading-tight">User flow</h1>
              <p className="text-ink-soft">Cerchio · come ci si muove nell’app, ruolo per ruolo</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Link to="/" className="min-h-10 inline-flex items-center rounded-full border border-line bg-surface px-4 font-bold shadow-card hover:border-primary-tint">Apri l’app</Link>
            <Link to="/flow" className="min-h-10 inline-flex items-center rounded-full border border-line bg-surface px-4 font-bold shadow-card hover:border-primary-tint">Flow</Link>
            <button type="button" onClick={saveSvg} className="min-h-10 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 font-bold shadow-card hover:border-primary-tint">
              <Download className="size-4" aria-hidden="true" /> SVG
            </button>
            <button type="button" onClick={savePng} className="min-h-10 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 font-bold shadow-card hover:border-primary-tint">
              <Download className="size-4" aria-hidden="true" /> PNG
            </button>
            <button type="button" onClick={() => window.print()} className="min-h-10 inline-flex items-center gap-2 rounded-full bg-primary px-4 font-bold text-white">
              <Printer className="size-4" aria-hidden="true" /> PDF
            </button>
          </div>
        </header>

        <div className="mt-6 flex flex-wrap items-center gap-2 print:hidden" role="group" aria-label="Mostra">
          <button type="button" className={chip(!only)} aria-pressed={!only} onClick={() => setOnly(undefined)}>Tutto</button>
          {roles.map((r) => (
            <button key={r.label} type="button" className={chip(only === r.label)} aria-pressed={only === r.label} onClick={() => setOnly(r.label)}>
              {r.label}
            </button>
          ))}
        </div>

        <Legend />

        <section className="mt-4 overflow-x-auto rounded-[var(--radius-card)] border border-line/70 bg-surface shadow-card print:overflow-visible print:shadow-none bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] [background-size:18px_18px]">
          <div className="w-max p-2">
            <UserFlow root={root} svgId={SVG_ID} />
          </div>
        </section>
        <p className="mt-2 text-sm text-ink-soft print:hidden">Tocca un nodo con la rotta per aprire la schermata. Su schermi stretti il diagramma scorre di lato.</p>

        <h2 id="flussi" className="mt-12 text-xl font-black break-before-page">Flussi chiave, passo per passo</h2>
        <p className="mt-1 text-ink-soft">I primi tre raccontano la differenza di Cerchio (brief, §12).</p>
        <ol className="mt-4 grid gap-4 lg:grid-cols-2">
          {flows.map((f, i) => (
            <li key={f.id} className="rounded-[var(--radius-card)] border border-line/70 bg-surface p-5 shadow-card break-inside-avoid print:shadow-none">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-sm font-black text-ink-soft tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="text-lg font-black">{f.title}</h3>
                {f.key && <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-white">Chiave</span>}
              </div>
              <p className="mt-1 text-ink-soft">{f.why}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-2">
                {f.steps.map((s, j) => (
                  <div key={j} className="flex items-center gap-1.5">
                    <Step who={s.who} label={s.label} path={s.path} />
                    {j < f.steps.length - 1 && <ArrowRight className="size-4 text-ink-soft/60 shrink-0" aria-hidden="true" />}
                  </div>
                ))}
              </div>
              {f.alt && (
                <ul className="mt-3 flex flex-col gap-1 border-l-2 border-line pl-3 text-sm text-ink-soft">
                  {f.alt.map((x) => <li key={x}><span className="font-bold text-ink">Oppure</span> · {x}</li>)}
                </ul>
              )}
              <p className="mt-3 text-xs font-semibold text-ink-soft">Nel prototipo: {f.start}</p>
            </li>
          ))}
        </ol>

        <footer className="mt-10 text-center text-sm text-ink-soft">Prototipo di tesi · dati finti, nessuna chiamata di rete</footer>
      </div>
    </div>
  )
}

function Legend() {
  const pill = 'inline-block h-5 rounded-full px-2.5 text-[11px] font-bold leading-5'
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-soft">
      <span className="flex items-center gap-2"><span className={`${pill} bg-primary text-white`}>Ruolo</span> chi usa l’app</span>
      <span className="flex items-center gap-2"><span className={`${pill} bg-accent-200 text-accent-900`}>Sezione</span> voce della home o della tab bar</span>
      <span className="flex items-center gap-2"><span className={`${pill} bg-ink text-white`}>Schermata</span> porta altrove</span>
      <span className="flex items-center gap-2"><span className={`${pill} bg-surface text-ink border border-accent-200`}>Azione</span> punto d’arrivo</span>
      <span className="flex items-center gap-2"><span className={`${pill} bg-surface text-ink border border-dashed border-ink-soft`}>auto</span> arriva da sola, simulata</span>
    </div>
  )
}

function Step({ who, label, path }: { who: Who; label: string; path?: string }) {
  const body = (
    <>
      <span className="text-[10px] font-black uppercase tracking-wider opacity-70">{whoLabel[who]}</span>
      <span className="font-bold leading-tight">{label}</span>
    </>
  )
  const cls = `flex flex-col rounded-xl border px-3 py-1.5 ${tone[who].chip}`
  return path ? <a href={withBase(path)} target="_blank" rel="noreferrer" className={`${cls} hover:shadow-card`}>{body}</a> : <div className={cls}>{body}</div>
}
