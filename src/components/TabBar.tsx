import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export interface Tab {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  badge?: number
}

export function TabBar({ tabs }: { tabs: Tab[] }) {
  return (
    <nav className="sticky bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)]" aria-label="Sezioni">
      <ul className="flex">
        {tabs.map(({ to, label, icon: Icon, end, badge }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 pt-2.5 pb-2 min-h-14 text-xs font-bold ${isActive ? 'text-primary' : 'text-ink-soft'}`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`grid place-items-center h-8 w-14 rounded-full ${isActive ? 'bg-primary-soft' : ''}`}>
                    <Icon className="size-5.5" strokeWidth={isActive ? 2.5 : 2} aria-hidden="true" />
                  </span>
                  {label}
                  {!!badge && (
                    <span className="absolute top-1.5 left-1/2 ml-3 min-w-5 h-5 px-1 rounded-full bg-primary text-white text-[11px] grid place-items-center" aria-label={`${badge} aperti`}>
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
