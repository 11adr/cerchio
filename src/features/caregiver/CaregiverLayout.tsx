import { Activity, BookOpen, Bell, CalendarDays, Settings, Users } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { TabBar } from '../../components/TabBar'
import { copy } from '../../copy'
import { elder, ME_CAREGIVER } from '../../data/mock'
import { useOpenAlerts, useStore } from '../../store/useStore'

export function CaregiverLayout() {
  const open = useOpenAlerts()
  const me = useStore((s) => s.contacts.find((c) => c.id === ME_CAREGIVER))!
  const t = copy.caregiver

  return (
    <div className="flex-1 flex flex-col">
      <header className="flex items-center gap-3 px-5 pr-12 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <span className="grid place-items-center size-11 rounded-full bg-accent-100 text-primary-strong font-black text-lg" aria-hidden="true">
          {elder.shortName[0]}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-lg font-extrabold leading-tight">{t.hello(me.name)}</p>
          <p className="text-sm text-ink-soft leading-tight">{t.about(elder.name)}</p>
        </div>
        <Link to="/caregiver/impostazioni" className="size-11 grid place-items-center rounded-full hover:bg-surface-2 text-ink-soft" aria-label={t.settings}>
          <Settings className="size-5.5" />
        </Link>
      </header>
      <div className="flex-1">
        <Outlet />
      </div>
      <TabBar
        tabs={[
          { to: '/caregiver', label: t.tabs.stato, icon: Activity, end: true },
          { to: '/caregiver/avvisi', label: t.tabs.avvisi, icon: Bell, badge: open.length },
          { to: '/caregiver/cerchia', label: t.tabs.cerchia, icon: Users },
          { to: '/caregiver/turni', label: t.tabs.turni, icon: CalendarDays },
          { to: '/caregiver/diario', label: t.tabs.diario, icon: BookOpen },
        ]}
      />
    </div>
  )
}
