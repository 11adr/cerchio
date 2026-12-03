import { BellRing, CircleAlert, FlaskConical, MessageSquareText, Pill, RotateCcw, Smartphone, Sun, Timer, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { copy } from '../../copy'
import type { Role } from '../../data/types'
import { useStore } from '../../store/useStore'

export const roleHome: Record<Role, string> = {
  anziano: '/anziano',
  caregiver: '/caregiver',
  esterno: '/esterno',
  sms: '/sms',
}

const roles: Role[] = ['anziano', 'caregiver', 'esterno', 'sms']

/** Contenuto del pannello demo: cambio ruolo ed eventi simulati. */
export function DemoPanelContent({ onDone }: { onDone?: () => void }) {
  const navigate = useNavigate()
  const role = useStore((s) => s.role)
  const setRole = useStore((s) => s.setRole)
  const demo = useStore((s) => s.demo)
  const mode = useStore((s) => s.settings.mode)
  const setMode = useStore((s) => s.setMode)

  const go = (r: Role, path = roleHome[r]) => {
    setRole(r)
    navigate(path)
  }

  const events: { label: string; to: Role; icon: LucideIcon; run?: () => void; path?: string }[] = [
    { label: copy.demo.checkinReminder, to: 'anziano', icon: Sun, run: demo.checkinReminder },
    { label: copy.demo.medReminder, to: 'anziano', icon: Pill, run: demo.medReminder },
    { label: copy.demo.missedCheckin, to: 'caregiver', icon: BellRing, run: demo.missedCheckin },
    { label: copy.demo.phoneStill, to: 'caregiver', icon: Smartphone, run: demo.phoneStill },
    { label: copy.demo.sos, to: 'caregiver', icon: CircleAlert, run: demo.sos },
    { label: copy.demo.smsToAnna, to: 'sms', icon: MessageSquareText, run: () => { demo.smsToAnna() } },
    { label: copy.demo.externalLate, to: 'caregiver', icon: Timer, run: demo.externalLate },
  ]

  return (
    <div className="flex flex-col gap-6 text-[15px]">
      <section>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-soft mb-2">{copy.demo.role}</h3>
        <div className="grid grid-cols-2 gap-2">
          {roles.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => { go(r); onDone?.() }}
              className={`min-h-12 rounded-2xl px-3 text-left font-bold border-2 ${role === r ? 'border-primary bg-primary-soft text-primary-strong' : 'border-line bg-surface hover:border-primary-tint'}`}
              aria-pressed={role === r}
            >
              <span className="block leading-tight">{copy.ruolo.roles[r].name}</span>
              <span className="block text-xs font-semibold text-ink-soft leading-tight capitalize">{r === 'sms' ? 'senza app' : r}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => { setRole(null); navigate('/'); onDone?.() }}
          className="mt-2 text-sm font-bold text-primary-strong underline underline-offset-4 min-h-10"
        >
          Torna alla scelta del ruolo
        </button>
      </section>

      <section>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-soft mb-2">{copy.demo.mode}</h3>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={copy.demo.mode}>
          {(['autonoma', 'assistita'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className={`min-h-11 rounded-2xl px-3 font-bold border-2 ${mode === m ? 'border-primary bg-primary-soft text-primary-strong' : 'border-line bg-surface hover:border-primary-tint'}`}
            >
              {copy.mode[m]}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-soft mb-2">{copy.demo.events}</h3>
        <ul className="flex flex-col gap-2">
          {events.map(({ label, to, icon: Icon, run }) => (
            <li key={label}>
              <button
                type="button"
                disabled={!run}
                onClick={() => {
                  if (!run) return
                  go(to)
                  // lascia che la rotta cambi prima di far scendere la notifica
                  setTimeout(run, 350)
                  onDone?.()
                }}
                className="w-full flex items-center gap-3 min-h-12 rounded-2xl bg-surface border border-line px-3 text-left font-bold hover:border-primary-tint disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Icon className="size-5 text-primary shrink-0" aria-hidden="true" />
                <span className="flex-1 leading-tight">{label}</span>
                <span className="text-xs font-semibold text-ink-soft">
                  {copy.demo.toRole(copy.ruolo.roles[to].name)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <button
        type="button"
        onClick={() => { demo.reset(); if (role) navigate(roleHome[role]); onDone?.() }}
        className="flex items-center justify-center gap-2 min-h-12 rounded-2xl border-2 border-dashed border-line font-bold text-ink-soft hover:border-primary-tint"
      >
        <RotateCcw className="size-4.5" aria-hidden="true" />
        {copy.demo.reset}
      </button>
    </div>
  )
}

/** Su telefono: icona discreta in alto a destra che apre un pannello dal basso. */
export function DemoPanelMobile() {
  const open = useStore((s) => s.demoOpen)
  const setOpen = useStore((s) => s.setDemoOpen)
  // durante una chiamata il pannello resta raggiungibile, per passare al lato di Maria
  const inCall = useStore((s) => !!s.call)
  const { pathname } = useLocation()
  if (pathname === '/') return null

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`lg:hidden fixed right-1 top-[max(0.25rem,env(safe-area-inset-top))] ${inCall ? 'z-[55]' : 'z-30'} size-11 grid place-items-center rounded-full text-ink-soft/50 hover:text-primary`}
        aria-label={copy.demo.open}
      >
        <FlaskConical className="size-4.5" />
      </button>
      {open && (
        <div className="lg:hidden fixed inset-0 z-[60] flex flex-col justify-end bg-ink/30 animate-fade" onClick={() => setOpen(false)}>
          <div
            className="max-h-[88%] overflow-y-auto rounded-t-[2rem] bg-bg p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] animate-rise"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={copy.demo.title}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-lg font-extrabold">{copy.demo.title}</h2>
                <p className="text-sm text-ink-soft">{copy.demo.subtitle}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="size-11 grid place-items-center rounded-full hover:bg-surface-2" aria-label={copy.common.close}>
                <X className="size-5" />
              </button>
            </div>
            <DemoPanelContent onDone={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  )
}
