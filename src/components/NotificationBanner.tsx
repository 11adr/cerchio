import { MessageCircle, X } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { copy } from '../copy'
import type { AppNotification, NotificationAction } from '../data/types'
import { useStore } from '../store/useStore'
import { Logo } from './Logo'

/** Banner che scende dall'alto, come una notifica di sistema. Simula le notifiche a telefono bloccato. */
export function NotificationBanner() {
  const role = useStore((s) => s.role)
  const notifications = useStore((s) => s.notifications)
  const current = notifications.find((n) => n.role === role)
  if (!current) return null
  return <Banner key={current.id} n={current} />
}

function Banner({ n }: { n: AppNotification }) {
  const navigate = useNavigate()
  const dismiss = useStore((s) => s.dismissNotification)
  const checkIn = useStore((s) => s.checkIn)
  const setMed = useStore((s) => s.setMed)

  // Le notifiche senza azioni spariscono da sole.
  useEffect(() => {
    if (n.actions?.length) return
    const t = setTimeout(() => dismiss(n.id), 9000)
    return () => clearTimeout(t)
  }, [n, dismiss])

  const run = (a: NotificationAction) => {
    dismiss(n.id)
    switch (a.action) {
      case 'checkin-bene':
        checkIn('bene')
        navigate('/anziano/conferma')
        break
      case 'farmaco-presa':
        if (a.payload) setMed(a.payload, 'presa')
        break
      case 'farmaco-tardi':
        if (a.payload) setMed(a.payload, 'piu-tardi')
        break
      default:
        if (n.to) navigate(n.to)
    }
  }

  return (
    <div className="fixed inset-x-0 top-0 z-40 p-2 pt-[max(0.5rem,env(safe-area-inset-top))] animate-drop" role="status" aria-live="polite">
      <div className="rounded-[1.4rem] bg-white/90 backdrop-blur-xl shadow-[0_12px_32px_-12px_rgb(58_46_44/0.45)] border border-white overflow-hidden">
        <div className="flex items-start gap-3 p-3.5">
          <button
            type="button"
            className="flex flex-1 items-start gap-3 text-left min-w-0"
            onClick={() => { dismiss(n.id); if (n.to) navigate(n.to) }}
          >
            {n.app === 'Messaggi' ? (
              <span className="grid place-items-center size-10 shrink-0 rounded-xl bg-[#34c759] text-white">
                <MessageCircle className="size-6" fill="currentColor" aria-hidden="true" />
              </span>
            ) : (
              <span className="grid place-items-center size-10 shrink-0 rounded-xl bg-bg border border-line">
                <Logo size={28} />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between text-xs text-ink-soft font-semibold">
                <span>{n.app}</span>
                <span>adesso</span>
              </span>
              <span className="block font-extrabold leading-snug">{n.title}</span>
              <span className="block text-sm text-ink-soft leading-snug">{n.body}</span>
            </span>
          </button>
          <button
            type="button"
            className="size-10 -mr-1 -mt-1 shrink-0 grid place-items-center rounded-full text-ink-soft hover:bg-surface-2"
            onClick={() => dismiss(n.id)}
            aria-label={copy.common.close}
          >
            <X className="size-4.5" />
          </button>
        </div>
        {!!n.actions?.length && (
          <div className="flex border-t border-line">
            {n.actions.map((a, i) => (
              <button
                key={a.label}
                type="button"
                onClick={() => run(a)}
                className={`flex-1 min-h-14 font-extrabold text-lg ${i === 0 ? 'text-primary' : 'text-ink-soft border-l border-line'}`}
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
