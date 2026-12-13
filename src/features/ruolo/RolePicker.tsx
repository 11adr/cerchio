import { ChevronRight, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Wordmark } from '../../components/Logo'
import { copy } from '../../copy'
import type { Role } from '../../data/types'
import { BASE, savedVersions, versionLabel } from '../../lib/base'
import { useStore } from '../../store/useStore'
import { roleHome } from '../demo/DemoPanel'

const roles: Role[] = ['anziano', 'caregiver', 'esterno', 'sms']

export function RolePicker() {
  const navigate = useNavigate()
  const setRole = useStore((s) => s.setRole)

  return (
    <main className="flex-1 flex flex-col px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-8">
      <Wordmark size={34} className="animate-rise" />

      <h1 className="mt-14 text-[2rem] leading-tight font-semibold">{copy.ruolo.title}</h1>

      <ul className="mt-6 rounded-[var(--radius-card)] bg-surface border border-line divide-y divide-line overflow-hidden">
        {roles.map((role) => (
          <li key={role}>
            <button
              type="button"
              onClick={() => { setRole(role); navigate(roleHome[role]) }}
              className="w-full flex items-center gap-4 px-5 min-h-18 text-left hover:bg-surface-2 transition-colors"
            >
              <span className="flex-1 min-w-0">
                <span className="block text-lg font-semibold">{copy.ruolo.roles[role].name}</span>
                <span className="block text-ink-soft">{copy.ruolo.roles[role].desc}</span>
              </span>
              <ChevronRight className="size-5 text-ink-soft shrink-0" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => navigate('/primo-accesso')}
        className="mt-3 flex items-center gap-3 px-5 min-h-14 rounded-[var(--radius-card)] text-primary font-semibold hover:bg-accent-50"
      >
        <Plus className="size-5" aria-hidden="true" />
        {copy.ruolo.onboarding.title}
      </button>

      <footer className="mt-auto pt-10 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-ink-soft">
        {versionLabel && <span className="font-semibold text-ink">{versionLabel}</span>}
        <Link to="/sitemap" className="hover:text-ink">{copy.ruolo.sitemap}</Link>
        <Link to="/flow" className="hover:text-ink">{copy.ruolo.flow}</Link>
        {BASE === '/' &&
          savedVersions.map((v) => (
            <a key={v.path} href={v.path} className="hover:text-ink" title={v.desc}>{v.name}</a>
          ))}
      </footer>
    </main>
  )
}
