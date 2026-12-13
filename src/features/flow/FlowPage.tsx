import { ArrowRight, Hand, Printer } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../../components/Logo'
import { whoLabel } from '../sitemap/data'
import { tone } from '../sitemap/Sitemap'
import { flows, type Flow, type Step } from './flows'
import hotspots from './hotspots.json'
import { withBase } from '../../lib/base'

type Box = { x: number; y: number; w: number; h: number }
const spots = hotspots as Record<string, Box>

/**
 * /flow: i flow principali, schermata per schermata, con la freccia e l'azione
 * che porta alla schermata successiva. Pensata anche per la stampa (A4 orizzontale).
 */
export function FlowPage() {
  useEffect(() => {
    document.title = 'Cerchio · Flow'
    return () => { document.title = 'Cerchio' }
  }, [])

  const main = flows.filter((f) => f.main)
  const other = flows.filter((f) => !f.main)

  return (
    <div className="flowpage min-h-screen bg-bg text-ink text-[15px] print:bg-white">
      <style>{'@page { size: A4 landscape; margin: 10mm } @media print { html, body { background: #fff } .flowpage { font-size: 11px } }'}</style>
      <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10 print:p-0 print:max-w-none">
        <header className="flex flex-wrap items-start justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <h1 className="text-2xl font-semibold leading-tight">Flow principali</h1>
              <p className="text-ink-soft">Cerchio · le schermate una dopo l’altra, con cosa si tocca per andare avanti</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/" className="min-h-10 inline-flex items-center rounded-full border border-line bg-surface px-4 font-bold shadow-card hover:border-primary-tint">Apri l’app</Link>
            <Link to="/sitemap" className="min-h-10 inline-flex items-center rounded-full border border-line bg-surface px-4 font-bold shadow-card hover:border-primary-tint">User flow</Link>
            <button type="button" onClick={() => window.print()} className="min-h-10 inline-flex items-center gap-2 rounded-full bg-primary px-4 font-bold text-white shadow-accent hover:bg-primary-strong">
              <Printer className="size-4" aria-hidden="true" /> Stampa / PDF
            </button>
          </div>
        </header>

        <nav className="mt-6 grid gap-3 sm:grid-cols-2 print:hidden" aria-label="Indice dei flow">
          {[{ title: 'Principali', list: main, start: 1 }, { title: 'Altri flow', list: other, start: main.length + 1 }].map((g) => (
            <div key={g.title} className="rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-card">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-soft">{g.title}</h2>
              <ol className="mt-2 grid gap-1">
                {g.list.map((f, i) => (
                  <li key={f.id}>
                    <a href={`#${f.id}`} className="flex gap-2 rounded-lg px-1 py-0.5 font-bold hover:text-primary">
                      <span className="w-5 text-ink-soft tabular-nums">{g.start + i}</span>
                      {f.title}
                      <span className="ml-auto whitespace-nowrap text-sm font-semibold text-ink-soft">{f.paths.reduce((n, p) => n + p.steps.length, 0)} schermate</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </nav>

        <Legend />

        {flows.map((f, i) => (
          <FlowSection key={f.id} flow={f} n={i + 1} first={i === 0} />
        ))}
      </div>
    </div>
  )
}

function Legend() {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-soft print:hidden">
      <span className="inline-flex items-center gap-2">
        <span className="inline-block h-4 w-7 rounded-md border-2 border-primary bg-primary/15" aria-hidden="true" /> dove si tocca
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="inline-block h-4 w-7 rounded-md border-2 border-dashed border-primary" aria-hidden="true" /> da guardare
      </span>
      <span className="inline-flex items-center gap-2">
        <ArrowRight className="size-4 text-primary" aria-hidden="true" /> azione per passare alla schermata dopo
      </span>
      <span>(auto) = in un’app vera arriva da sola; nel prototipo si simula dal pannello demo</span>
    </div>
  )
}

function FlowSection({ flow, n, first }: { flow: Flow; n: number; first: boolean }) {
  const people = [...new Set(flow.paths.flatMap((p) => p.steps.map((s) => s.who)))]
  return (
    <section id={flow.id} className={`mt-12 scroll-mt-6 ${first ? 'print:mt-0' : 'print:mt-0 print:break-before-page'}`}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-sm font-semibold uppercase tracking-wider text-primary">
          Flow {n} · {flow.main ? 'principale' : 'secondario'}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {people.map((w) => (
            <span key={w} className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-bold ${tone[w].chip}`}>
              <span className={`size-1.5 rounded-full ${tone[w].dot}`} aria-hidden="true" />
              {whoLabel[w]}
            </span>
          ))}
        </div>
      </div>
      <h2 className="mt-1 text-[1.75rem] font-semibold leading-tight print:text-[20px]">{flow.title}</h2>
      <p className="mt-1 max-w-3xl text-ink-soft print:max-w-none">{flow.why}</p>

      {flow.paths.map((p, pi) => (
        <div key={pi} className={`mt-6 print:mt-3 ${pi > 0 ? 'print:break-before-page' : ''}`}>
          {p.label && (
            <h3 className="mb-3 inline-flex rounded-full bg-surface-2 px-3 py-1 text-sm font-semibold print:mb-2">{p.label}</h3>
          )}
          <ol className="flex flex-wrap items-start gap-y-6 print:gap-y-3">
            {p.steps.map((s, si) => (
              <li key={s.id} className="flex items-start print:break-inside-avoid">
                {si > 0 && <Arrow text={p.steps[si - 1].action} />}
                <Screen flow={flow.id} step={s} n={si + 1} last={si === p.steps.length - 1} />
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  )
}

function Arrow({ text }: { text?: string }) {
  return (
    <div className="flex w-[112px] shrink-0 flex-col items-center px-2 pt-[160px] text-center print:w-[76px] print:px-1 print:pt-[80px]">
      <span className="text-[12.5px] font-bold leading-snug text-ink print:text-[8.5px]">{text}</span>
      <svg viewBox="0 0 96 12" className="mt-1.5 w-full text-primary" aria-hidden="true">
        <path d="M2 6h88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M84 1.5 91 6l-7 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

function Screen({ flow, step, n, last }: { flow: string; step: Step; n: number; last: boolean }) {
  const key = `${flow}-${step.id}`
  const spot = spots[key]
  const look = step.look || last
  return (
    <figure className="w-[172px] shrink-0 print:w-[104px]">
      <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface shadow-card print:rounded-[14px] print:shadow-none">
        <img
          src={withBase(`/flows/${key}.jpg`)}
          alt={`${step.title}: ${step.note}`}
          width={390}
          height={844}
          loading="lazy"
          className="block w-full h-auto"
        />
        {spot && (
          <span
            className={`absolute rounded-[10px] border-[2.5px] border-primary ${look ? 'border-dashed' : 'bg-primary/15'}`}
            style={{ left: `calc(${spot.x}% - 4px)`, top: `calc(${spot.y}% - 4px)`, width: `calc(${spot.w}% + 8px)`, height: `calc(${spot.h}% + 8px)` }}
            aria-hidden="true"
          >
            {!look && (
              <span className="absolute -right-2 -bottom-2 grid size-6 place-items-center rounded-full bg-primary text-white shadow-pop print:size-4">
                <Hand className="size-3.5 print:size-2.5" aria-hidden="true" />
              </span>
            )}
          </span>
        )}
      </div>
      <figcaption className="mt-2 px-0.5">
        <div className="flex items-center gap-1.5">
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-semibold text-white tabular-nums print:size-4 print:text-[9px]">{n}</span>
          <span className={`size-2 shrink-0 rounded-full ${tone[step.who].dot}`} title={whoLabel[step.who]} aria-hidden="true" />
          <span className="text-[11px] font-bold text-ink-soft">{whoLabel[step.who]}</span>
        </div>
        <p className="mt-1 font-semibold leading-tight print:text-[10px]">{step.title}</p>
        <p className="mt-0.5 text-[13px] leading-snug text-ink-soft print:text-[8.5px]">{step.note}</p>
      </figcaption>
    </figure>
  )
}
