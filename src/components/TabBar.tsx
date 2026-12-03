import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export interface Tab {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  badge?: number
}

/** Barra in basso a pillola, sospesa sopra il contenuto. */
export function TabBar({ tabs }: { tabs: Tab[] }) {
  return (
    <nav
      className="sticky bottom-0 z-20 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-bg via-bg/80 to-transparent"
      aria-label="Sezioni"
    >
      <ul className="flex rounded-[1.75rem] border border-line/70 bg-surface/90 backdrop-blur-xl shadow-pop p-1.5">
        {tabs.map(({ to, label, icon: Icon, end, badge }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 py-1.5 min-h-14 rounded-[1.35rem] text-[11px] font-bold transition-colors ${isActive ? 'bg-accent-50 text-primary' : 'text-ink-soft hover:text-ink'}`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="size-5.5 mt-1" strokeWidth={isActive ? 2.4 : 2} aria-hidden="true" />
                  {label}
                  {!!badge && (
                    <span className="absolute top-0.5 left-1/2 ml-2 min-w-5 h-5 px-1 rounded-full bg-primary text-white text-[11px] grid place-items-center ring-2 ring-surface" aria-label={`${badge} aperti`}>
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
