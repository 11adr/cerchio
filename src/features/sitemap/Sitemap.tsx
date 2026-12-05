import { ArrowRight, Printer } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../../components/Logo'
import { areas, flows, whoLabel, type Screen, type Who } from './data'

/** Colori per persona: gli stessi della scelta del ruolo. */
const tone: Record<Who, { dot: string; chip: string; head: string }> = {
  anziano: { dot: 'bg-primary', chip: 'bg-accent-50 text-primary border-accent-100', head: 'bg-accent-50' },
  caregiver: { dot: 'bg-sage', chip: 'bg-sage-soft text-sage-ink border-sage/15', head: 'bg-sage-soft' },
  esterno: { dot: 'bg-amber', chip: 'bg-amber-soft text-amber border-amber/15', head: 'bg-amber-soft' },
  sms: { dot: 'bg-ink-soft', chip: 'bg-surface-2 text-ink border-line', head: 'bg-surface-2' },
  sistema: { dot: 'bg-ink', chip: 'bg-surface text-ink-soft border-line', head: 'bg-surface-2' },
}

/**
 * /sitemap: mappa delle schermate e dei flussi, fuori dalla cornice del telefono.
 * Serve per progettare le schermate e per mostrarla in tesi (si stampa bene in PDF).
 */
export function Sitemap() {
  useEffect(() => {
    document.title = 'Cerchio · Mappa dell’app'
    return () => { document.title = 'Cerchio' }
  }, [])

  return (
    <div className="min-h-screen bg-bg text-ink text-[15px] print:bg-white">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <h1 className="text-2xl font-black leading-tight">Mappa dell’app</h1>
              <p className="text-ink-soft">Cerchio · schermate e flussi del prototipo</p>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <Link to="/" className="min-h-10 inline-flex items-center rounded-full border border-line bg-surface px-4 font-bold shadow-card hover:border-primary-tint">
              Apri l’app
            </Link>
            <button type="button" onClick={() => window.print()} className="min-h-10 inline-flex items-center gap-2 rounded-full bg-primary px-4 font-bold text-white">
              <Printer className="size-4" aria-hidden="true" /> Stampa / PDF
            </button>
          </div>
        </header>

        <Legend />

        <nav className="mt-6 flex flex-wrap gap-2 print:hidden" aria-label="Sezioni">
          {areas.map((a) => (
            <a key={a.id} href={`#${a.id}`} className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-bold hover:border-primary-tint">{a.title}</a>
          ))}
          <a href="#flussi" className="rounded-full bg-ink px-3 py-1.5 text-sm font-bold text-white">Flussi</a>
        </nav>

        <h2 className="mt-10 text-xl font-black">Schermate</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {areas.map((a) => (
            <section
              key={a.id}
              id={a.id}
              className="scroll-mt-6 rounded-[var(--radius-card)] border border-line/70 bg-surface shadow-card overflow-hidden break-inside-avoid print:shadow-none"
            >
              <div className={`px-5 py-4 ${tone[a.who].head}`}>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-soft">
                  <span className={`size-2 rounded-full ${tone[a.who].dot}`} aria-hidden="true" />{a.person}
                </p>
                <h3 className="mt-1 text-lg font-black">{a.title}</h3>
                <p className="mt-1 text-sm text-ink-soft leading-snug">{a.intro}</p>
              </div>
              <Tree items={a.screens} />
            </section>
          ))}
        </div>

        <h2 id="flussi" className="mt-12 scroll-mt-6 text-xl font-black">Flussi</h2>
        <p className="mt-1 text-ink-soft">I primi tre sono quelli che raccontano la differenza di Cerchio (brief, §12).</p>
        <ol className="mt-4 flex flex-col gap-4">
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
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-line/70 bg-surface px-4 py-3 text-sm shadow-card print:shadow-none">
      {(Object.keys(whoLabel) as Who[]).map((w) => (
        <span key={w} className="flex items-center gap-2 font-semibold">
          <span className={`size-2.5 rounded-full ${tone[w].dot}`} aria-hidden="true" />{whoLabel[w]}
        </span>
      ))}
      <span className="flex items-center gap-2 text-ink-soft">
        <span className="rounded-md border border-dashed border-ink-soft/50 px-1.5 text-xs font-bold">auto</span> appare da sola, simulata
      </span>
      <span className="flex items-center gap-2 text-ink-soft"><code className="rounded bg-surface-2 px-1.5 text-xs">/rotta</code> tocca per aprire</span>
    </div>
  )
}

/** Albero delle schermate: rientro e linea a sinistra per i livelli. */
function Tree({ items, depth = 0 }: { items: Screen[]; depth?: number }) {
  return (
    <ul className={depth === 0 ? 'p-4 flex flex-col gap-1' : 'ml-3 mt-1 border-l-2 border-line pl-3 flex flex-col gap-1'}>
      {items.map((s) => (
        <li key={s.name}>
          <div className="rounded-xl px-2 py-1.5 hover:bg-surface-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className={depth === 0 ? 'font-extrabold' : 'font-bold'}>{s.name}</span>
              {s.auto && <span className="rounded-md border border-dashed border-ink-soft/50 px-1.5 text-[11px] font-bold text-ink-soft">auto</span>}
              {s.path && <Route path={s.path} />}
            </div>
            {s.note && <p className="text-sm text-ink-soft leading-snug">{s.note}</p>}
          </div>
          {s.children && <Tree items={s.children} depth={depth + 1} />}
        </li>
      ))}
    </ul>
  )
}

function Route({ path }: { path: string }) {
  const cls = 'rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft'
  // le rotte con :id dipendono da un avviso aperto: si mostrano, ma non si aprono
  if (path.includes(':')) return <code className={cls}>{path}</code>
  return (
    <a href={path} target="_blank" rel="noreferrer" className={`${cls} hover:bg-accent-100 hover:text-primary print:text-ink-soft`}>
      {path}
    </a>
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
  return path ? (
    <a href={path} target="_blank" rel="noreferrer" className={`${cls} hover:shadow-card`}>{body}</a>
  ) : (
    <div className={cls}>{body}</div>
  )
}
