import { CalendarClock, HeartHandshake, NotebookPen, UserRound, Users } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { ButtonLink } from '../../components/Button'
import { TabBar } from '../../components/TabBar'
import { copy } from '../../copy'
import { ME_EXTERNAL } from '../../data/mock'
import { todayShift, useOpenAlerts, useStore } from '../../store/useStore'

/** Esperienza del caregiver esterno (Elena): turni, assistito, consegne, famiglia. */
export function EsternoLayout() {
  const me = useStore((s) => s.contacts.find((c) => c.id === ME_EXTERNAL))
  const shift = useStore((s) => todayShift(s.shifts))
  const open = useOpenAlerts()
  const t = copy.esterno
  const onShift = shift?.status === 'in-corso'
  const myAlerts = onShift ? open.filter((a) => a.chain.includes(ME_EXTERNAL)).length : 0

  if (!me) return <Left />

  return (
    <div className="flex-1 flex flex-col">
      <header className="flex items-center gap-3 px-5 pr-12 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <span className="grid place-items-center size-11 rounded-full bg-amber-soft text-amber font-black text-lg" aria-hidden="true">
          {me.name[0]}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-lg font-extrabold leading-tight">{t.hello(me.name)}</p>
          <p className="text-sm text-ink-soft leading-tight">{t.about}</p>
        </div>
        <Link to="/esterno/profilo" className="size-11 grid place-items-center rounded-full hover:bg-surface-2 text-ink-soft" aria-label={t.profile}>
          <UserRound className="size-5.5" />
        </Link>
      </header>
      <div className="flex-1">
        <Outlet />
      </div>
      <TabBar
        tabs={[
          { to: '/esterno', label: t.tabs.turno, icon: CalendarClock, end: true, badge: myAlerts },
          { to: '/esterno/assistito', label: t.tabs.assistito, icon: HeartHandshake },
          { to: '/esterno/consegne', label: t.tabs.consegne, icon: NotebookPen },
          { to: '/esterno/famiglia', label: t.tabs.cerchia, icon: Users },
        ]}
      />
    </div>
  )
}

function Left() {
  const t = copy.esterno.profilePage
  return (
    <main className="flex-1 flex flex-col justify-center gap-3 px-6">
      <h1 className="text-[1.8rem] leading-tight font-black">{t.left}</h1>
      <p className="text-lg text-ink-soft">{t.leftSub}</p>
      <ButtonLink to="/" variant="secondary" size="lg" className="mt-6">{copy.common.home}</ButtonLink>
    </main>
  )
}
