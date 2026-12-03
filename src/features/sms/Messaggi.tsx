import { ChevronLeft } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { copy } from '../../copy'
import { clock, dayLabel } from '../../lib/time'
import { useStore } from '../../store/useStore'

/**
 * Il telefono di Anna: un'app Messaggi simulata.
 * Anna non installa nulla: riceve un SMS con un link a una pagina web.
 */
export function Messaggi() {
  const sms = useStore((s) => s.sms)
  const t = copy.messaggi
  const thread = [...sms].reverse()

  return (
    <main className="flex-1 flex flex-col bg-white">
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-line px-3 pr-12 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 flex items-center gap-2">
        <Link to="/" className="size-11 grid place-items-center rounded-full text-[#2f7cf6]" aria-label={copy.common.back}>
          <ChevronLeft className="size-7" />
        </Link>
        <div className="flex-1 flex flex-col items-center -ml-11">
          <span className="grid place-items-center size-9 rounded-full bg-surface-2 text-ink-soft font-black text-sm" aria-hidden="true">C</span>
          <span className="text-xs font-semibold mt-0.5">{t.thread}</span>
        </div>
      </header>

      <p className="mx-6 mt-4 text-center text-xs text-ink-soft leading-relaxed">{t.note}</p>

      <ol className="flex-1 flex flex-col gap-2 px-3 py-4" aria-label={t.title}>
        {thread.length === 0 && <li className="m-auto text-center text-ink-soft px-8">{t.empty}</li>}
        {thread.map((m) => (
          <Fragment key={m.id}>
            <li className="text-center text-[11px] font-semibold text-ink-soft mt-2 first-letter:uppercase">
                {dayLabel(m.at)} {clock(m.at)}
              </li>
            <li className="max-w-[80%] rounded-[1.25rem] rounded-bl-md bg-[#e9e9eb] px-3.5 py-2 text-[15px] leading-snug text-[#1c1c1e] animate-rise">
              <SmsText text={m.text} alertId={m.alertId} />
            </li>
          </Fragment>
        ))}
      </ol>
    </main>
  )
}

/** Il link nel testo diventa toccabile e apre la pagina di risposta. */
function SmsText({ text, alertId }: { text: string; alertId: string }) {
  const match = text.match(/(\S+\/r\/\S+)$/)
  if (!match) return <>{text}</>
  const before = text.slice(0, match.index)
  return (
    <>
      {before}
      <Link to={`/r/${alertId}`} className="text-[#2f7cf6] underline underline-offset-2 break-all">
        {match[1]}
      </Link>
    </>
  )
}
