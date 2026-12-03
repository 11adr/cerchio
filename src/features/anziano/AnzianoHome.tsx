import { Check, ChevronRight, Hand, Settings, ShieldCheck, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Logo } from '../../components/Logo'
import { copy } from '../../copy'
import { elder } from '../../data/mock'
import { addDaysKey, clock, longDate, prettyDay } from '../../lib/time'
import { contactName, isPaused, useActiveSos, useStore, useTodayCheckin } from '../../store/useStore'

export function AnzianoHome() {
  const navigate = useNavigate()
  const checkIn = useStore((s) => s.checkIn)
  const contacts = useStore((s) => s.contacts)
  const today = useTodayCheckin()
  const sos = useActiveSos()
  const settings = useStore((s) => s.settings)
  const requestChange = useStore((s) => s.requestChange)
  const paused = isPaused(settings) && !today
  const resumeDay = paused ? prettyDay(addDaysKey(1, new Date(settings.pausedUntil + 'T12:00'))) : ''
  const t = copy.anziano

  return (
    <main className="flex-1 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-8">
      <header className="flex items-center gap-3">
        <Logo size={36} />
        <p className="text-ink-soft font-semibold first-letter:uppercase">{longDate()}</p>
      </header>
      <h1 className="mt-5 text-[1.9rem] leading-tight font-black">{t.greeting(new Date().getHours(), elder.shortName)}</h1>

      {sos && (
        <Link to="/anziano/sos" className="mt-5 flex items-center gap-3 rounded-[var(--radius-card)] bg-sos text-white p-4 font-extrabold">
          <span className="flex-1">{sos.status === 'preso-in-carico' ? t.sos.coming : t.sos.sent}</span>
          <ChevronRight className="size-6" aria-hidden="true" />
        </Link>
      )}

      {/* Il buongiorno di oggi: l'unica azione principale della Home */}
      {paused ? (
        <Card tone="soft" className="mt-6 p-6 animate-rise">
          <h2 className="text-2xl font-black">{copy.pausa.homeTitle}</h2>
          <p className="mt-1 text-ink-soft">{copy.pausa.homeSub(resumeDay)}</p>
          <Button
            size="lg"
            block
            className="mt-5"
            onClick={() => requestChange([copy.condivido.sumPauseOff], { settings: { pausedUntil: undefined } })}
          >
            {copy.pausa.resumeNow}
          </Button>
          <Button variant="ghost" size="md" block className="mt-2" onClick={() => { checkIn('bene'); navigate('/anziano/conferma') }}>
            {copy.pausa.checkinAnyway}
          </Button>
        </Card>
      ) : !today ? (
        <Card className="relative overflow-hidden mt-6 p-6 animate-rise shadow-pop">
          {/* Il segno di Cerchio, appena accennato */}
          <span className="pointer-events-none absolute -top-16 -right-16 size-36 rounded-full border-[16px] border-accent-50" aria-hidden="true" />
          <h2 className="relative text-2xl font-black">{t.checkin.question}</h2>
          <p className="mt-1 text-ink-soft">{t.checkin.hint}</p>
          <Button
            size="xl"
            block
            className="mt-6"
            icon={<Check className="size-8" strokeWidth={3} aria-hidden="true" />}
            onClick={() => { checkIn('bene'); navigate('/anziano/conferma') }}
          >
            {t.checkin.bene}
          </Button>
          <Button variant="ghost" size="lg" block className="mt-2" onClick={() => navigate('/anziano/non-bene')}>
            {t.checkin.nonBene}
          </Button>
        </Card>
      ) : today.status === 'bene' ? (
        <Card tone="sage" className="mt-6 p-6 flex gap-4 items-start animate-rise">
          <span className="grid place-items-center size-12 rounded-full bg-sage text-white shrink-0">
            <Check className="size-7" strokeWidth={3} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xl font-extrabold leading-snug">{t.checkin.doneBene(clock(today.at))}</p>
            <p className="text-sage-ink mt-1">{t.checkin.doneBeneSub}</p>
          </div>
        </Card>
      ) : (
        <Card tone="soft" className="mt-6 p-6 animate-rise">
          <p className="text-xl font-extrabold leading-snug">{t.checkin.doneNonBene(clock(today.at))}</p>
          <p className="text-ink-soft mt-1">
            {today.wantsCall ? t.checkin.doneNonBeneSubCall(contactName(contacts, contacts[0]?.id)) : t.checkin.doneNonBeneSub}
          </p>
        </Card>
      )}

      <nav className="mt-6 grid grid-cols-2 gap-3" aria-label="Menu">
        <Tile to="/anziano/cerchia" icon={Users} label={t.tiles.cerchia} />
        <Tile to="/anziano/condivido" icon={ShieldCheck} label={t.tiles.condivido} />
        <Tile to="/anziano/impostazioni" icon={Settings} label={t.tiles.impostazioni} />
        <Tile to="/anziano/sos" icon={Hand} label={t.tiles.sos} hint={t.tiles.sosHint} />
      </nav>
    </main>
  )
}

function Tile({ to, icon: Icon, label, hint }: { to: string; icon: LucideIcon; label: string; hint?: string }) {
  return (
    <Link
      to={to}
      className="flex flex-col gap-3 min-h-32 rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card p-4 hover:border-primary-tint active:scale-[0.98] transition"
    >
      <span className="grid place-items-center size-12 rounded-2xl bg-accent-50 text-primary">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <span className="text-lg font-extrabold leading-tight">{label}</span>
      {hint && <span className="-mt-2 text-sm text-ink-soft leading-snug">{hint}</span>}
    </Link>
  )
}
