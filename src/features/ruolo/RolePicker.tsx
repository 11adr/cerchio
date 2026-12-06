import { ChevronRight, HeartHandshake, MessageSquareText, Sparkles, Sun, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../../components/Logo'
import { copy } from '../../copy'
import type { Role } from '../../data/types'
import { BASE, savedVersions, versionLabel } from '../../lib/base'
import { useStore } from '../../store/useStore'
import { roleHome } from '../demo/DemoPanel'

const items: { role: Role; icon: LucideIcon; tint: string }[] = [
  { role: 'anziano', icon: Sun, tint: 'bg-accent-50 text-primary' },
  { role: 'caregiver', icon: HeartHandshake, tint: 'bg-sage-soft text-sage-ink' },
  { role: 'esterno', icon: UserRound, tint: 'bg-amber-soft text-amber' },
  { role: 'sms', icon: MessageSquareText, tint: 'bg-surface-2 text-ink' },
]

export function RolePicker() {
  const navigate = useNavigate()
  const setRole = useStore((s) => s.setRole)

  return (
    <main className="flex-1 px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-8">
      <div className="flex items-center gap-3 animate-rise">
        <Logo size={44} />
        <span className="text-2xl font-black tracking-tight">{copy.app.name}</span>
      </div>

      <h1 className="mt-10 text-[2rem] leading-tight font-black">{copy.ruolo.title}</h1>
      <p className="mt-2 text-ink-soft text-lg">{copy.ruolo.subtitle}</p>

      <ul className="mt-7 flex flex-col gap-3">
        {items.map(({ role, icon: Icon, tint }, i) => (
          <li key={role} className="animate-rise" style={{ animationDelay: `${60 * i}ms`, animationFillMode: 'backwards' }}>
            <button
              type="button"
              onClick={() => { setRole(role); navigate(roleHome[role]) }}
              className="w-full flex items-center gap-4 rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card p-4 text-left hover:border-primary-tint active:scale-[0.99] transition"
            >
              <span className={`grid place-items-center size-14 rounded-2xl shrink-0 ${tint}`}>
                <Icon className="size-7" aria-hidden="true" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-lg font-extrabold">{copy.ruolo.roles[role].name}</span>
                <span className="block text-ink-soft leading-snug">{copy.ruolo.roles[role].desc}</span>
              </span>
              <ChevronRight className="size-6 text-ink-soft shrink-0" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => navigate('/primo-accesso')}
        className="mt-6 w-full flex items-center gap-4 rounded-[var(--radius-card)] border-2 border-dashed border-accent-200 p-4 text-left hover:border-primary-tint"
      >
        <span className="grid place-items-center size-14 rounded-2xl shrink-0 bg-accent-50 text-primary">
          <Sparkles className="size-7" aria-hidden="true" />
        </span>
        <span className="flex-1">
          <span className="block text-lg font-extrabold">{copy.ruolo.onboarding.title}</span>
          <span className="block text-ink-soft leading-snug">{copy.ruolo.onboarding.desc}</span>
        </span>
      </button>

      <p className="mt-8 text-center text-sm text-ink-soft">{copy.ruolo.demoNote}</p>
      {versionLabel && <p className="mt-1 text-center text-sm font-bold text-ink">{versionLabel}</p>}
      <p className="mt-2 text-center text-sm">
        <Link to="/sitemap" className="font-bold text-primary underline-offset-4 hover:underline">{copy.ruolo.sitemap}</Link>
        <span className="text-ink-soft" aria-hidden="true"> · </span>
        <Link to="/flow" className="font-bold text-primary underline-offset-4 hover:underline">{copy.ruolo.flow}</Link>
      </p>
      {BASE === '/' && (
        <p className="mt-2 text-center text-sm text-ink-soft">
          {copy.ruolo.versions}{' '}
          {savedVersions.map((v, i) => (
            <span key={v.path}>
              {i > 0 && ' · '}
              <a href={v.path} className="font-bold text-primary underline-offset-4 hover:underline" title={v.desc}>{v.name}</a>
            </span>
          ))}
        </p>
      )}
    </main>
  )
}
