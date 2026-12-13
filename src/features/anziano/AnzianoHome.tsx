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
      <h1 className="mt-5 text-[1.9rem] leading-tight font-semibold">{t.greeting(new Date().getHours(), elder.shortName)}</h1>

      {sos && (
        <Link to="/anziano/sos" className="mt-5 flex items-center gap-3 rounded-[var(--radius-card)] bg-sos text-white p-4 font-semibold">
          <span className="flex-1">{sos.status === 'preso-in-carico' ? t.sos.coming : t.sos.sent}</span>
          <ChevronRight className="size-6" aria-hidden="true" />
        </Link>
      )}

      {/* Il buongiorno di oggi: l'unica azione principale della Home */}
      {paused ? (
        <Card tone="soft" className="mt-6 p-6 animate-rise">
          <h2 className="text-2xl font-semibold">{copy.pausa.homeTitle}</h2>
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
        <Card className="mt-6 p-6 animate-rise">
          <h2 className="text-2xl font-semibold">{t.checkin.question}</h2>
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
          <p className="text-xl font-semibold leading-snug self-center">{t.checkin.doneBene(clock(today.at))}</p>
        </Card>
      ) : (
        <Card tone="soft" className="mt-6 p-6 animate-rise">
          <p className="text-xl font-semibold leading-snug">{t.checkin.doneNonBene(clock(today.at))}</p>
          {today.wantsCall && <p className="text-ink-soft mt-1">{t.checkin.doneNonBeneSubCall(contactName(contacts, contacts[0]?.id))}</p>}
        </Card>
      )}

      <nav className="mt-6 grid grid-cols-2 gap-3" aria-label="Menu">
        <Tile to="/anziano/cerchia" icon={Users} label={t.tiles.cerchia} />
        <Tile to="/anziano/condivido" icon={ShieldCheck} label={t.tiles.condivido} />
        <Tile to="/anziano/impostazioni" icon={Settings} label={t.tiles.impostazioni} />
        <Tile to="/anziano/sos" icon={Hand} label={t.tiles.sos} />
      </nav>
    </main>
  )
}

function Tile({ to, icon: Icon, label }: { to: string; icon: LucideIcon; label: string }) {
  return (
    <Link
      to={to}
      className="flex flex-col justify-between gap-4 min-h-28 rounded-[var(--radius-card)] bg-surface border border-line p-4 hover:border-primary-tint active:scale-[0.98] transition"
    >
      <Icon className="size-7 text-primary" aria-hidden="true" />
      <span className="text-lg font-semibold leading-tight">{label}</span>
    </Link>
  )
}
