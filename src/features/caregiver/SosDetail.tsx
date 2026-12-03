import { Check, Footprints, MapPin, Phone, PhoneCall } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ScreenHeader } from '../../components/ScreenHeader'
import { copy } from '../../copy'
import { elder, ME_CAREGIVER } from '../../data/mock'
import { clock } from '../../lib/time'
import { contactName, useStore } from '../../store/useStore'

/** SOS attivo lato caregiver. Asciutto, rosso, diretto. */
export function SosDetail({ me = ME_CAREGIVER, base = '/caregiver' }: { me?: string; base?: string }) {
  const { id } = useParams()
  const a = useStore((s) => s.alerts.find((x) => x.id === id))
  const contacts = useStore((s) => s.contacts)
  const startCall = useStore((s) => s.startCall)
  const showPosition = useStore((s) => s.sharing.what.posizioneSos)
  const takeAlert = useStore((s) => s.takeAlert)
  const closeAlert = useStore((s) => s.closeAlert)
  const [sim112, setSim112] = useState(false)
  const [confirmClose, setConfirmClose] = useState(false)
  const t = copy.caregiver.sos
  const ext = me !== ME_CAREGIVER
  const listPath = ext ? base : '/caregiver/avvisi'

  if (!a) return <Navigate to={listPath} replace />

  if (a.status === 'chiuso') {
    return (
      <main className="flex-1 flex flex-col bg-bg">
        <ScreenHeader back={listPath} />
        <div className="flex-1 flex flex-col justify-center px-6 gap-2 pb-20">
          <span className="grid place-items-center size-14 rounded-full bg-sage text-white mb-2">
            <Check className="size-7" strokeWidth={3} aria-hidden="true" />
          </span>
          <h1 className="text-3xl font-black">{t.closed}</h1>
          <p className="text-lg text-ink-soft">{t.closedSub}</p>
          <p className="mt-4 text-ink-soft">{copy.caregiver.avviso.closed(contactName(contacts, a.closedBy), clock(a.closedAt!))}</p>
        </div>
      </main>
    )
  }

  const taken = a.status === 'preso-in-carico'

  return (
    <main className="flex-1 flex flex-col bg-sos text-white">
      <ScreenHeader back={base} tone="sos" />
      <div className="px-5 pb-8 flex flex-col gap-4">
        <div>
          <h1 className="text-[2.4rem] leading-none font-black">{t.title}</h1>
          <p className="mt-2 text-xl font-bold">{t.when(elder.shortName, clock(a.createdAt))}</p>
          {!taken && (
            <p className="mt-1 text-white/90 font-semibold">
              {a.exhausted ? copy.caregiver.avviso.exhausted : copy.caregiver.avvisi.now(contactName(contacts, a.chain[a.chainIndex]))}
            </p>
          )}
        </div>

        <section aria-labelledby="pos" className="rounded-[var(--radius-card)] bg-white text-ink overflow-hidden">
          {showPosition && <FakeMap />}
          <div className="p-4">
            <h2 id="pos" className="flex items-center gap-2 font-extrabold">
              <MapPin className="size-5 text-sos" aria-hidden="true" /> {t.position}
            </h2>
            <p className="mt-1 text-lg font-bold">{elder.address}</p>
            <p className="mt-1 text-sm text-ink-soft">{showPosition ? t.positionNote : t.positionOff}</p>
          </div>
        </section>

        {taken && (
          <div className="rounded-[var(--radius-card)] bg-sos-deep p-4" role="status">
            <p className="text-xl font-black">{a.takenBy === me ? t.takenMe : t.takenOther(contactName(contacts, a.takenBy))}</p>
            {a.takenBy === me && <p className="mt-1 text-white/90">{t.takenMeSub}</p>}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Button variant="sos-light" size="lg" icon={<Phone className="size-6" aria-hidden="true" />} onClick={() => startCall(a.id, { from: me })}>
            {t.call}
          </Button>
          <Button variant="sos-light" size="lg" icon={<PhoneCall className="size-6" aria-hidden="true" />} onClick={() => setSim112(true)}>
            {t.call112}
          </Button>
        </div>

        {!taken ? (
          <Button size="xl" block className="bg-white !text-sos-deep hover:bg-sos-soft" icon={<Footprints className="size-7" aria-hidden="true" />} onClick={() => takeAlert(a.id, me)}>
            {t.go}
          </Button>
        ) : confirmClose ? (
          <div className="rounded-[var(--radius-card)] bg-white text-ink p-4 animate-rise">
            <p className="font-bold">{t.closeConfirm}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="secondary" size="md" onClick={() => setConfirmClose(false)}>{copy.common.cancel}</Button>
              <Button variant="sos" size="md" onClick={() => closeAlert(a.id, me)}>{t.close}</Button>
            </div>
          </div>
        ) : (
          <Button variant="sos-light" size="lg" block onClick={() => setConfirmClose(true)}>
            {t.close}
          </Button>
        )}
      </div>

      {sim112 && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-6 animate-fade" role="dialog" aria-modal="true" aria-labelledby="sim112">
          <div className="rounded-[var(--radius-card)] bg-white text-ink p-6">
            <h2 id="sim112" className="text-xl font-black">{t.sim112Title}</h2>
            <p className="mt-2 text-ink-soft">{t.sim112Body}</p>
            <Button variant="secondary" size="md" block className="mt-5" onClick={() => setSim112(false)}>{copy.common.close}</Button>
          </div>
        </div>
      )}
    </main>
  )
}

/** Mappa finta, statica: nessun servizio esterno. */
function FakeMap() {
  return (
    <svg viewBox="0 0 360 170" className="block w-full h-40 bg-[oklch(0.955_0.008_266)]" role="img" aria-label="Mappa con la posizione di Maria">
      <rect x="0" y="0" width="360" height="170" fill="oklch(0.955 0.008 266)" />
      <g fill="oklch(0.91 0.012 266)">
        <rect x="14" y="12" width="90" height="56" rx="8" />
        <rect x="124" y="12" width="110" height="56" rx="8" />
        <rect x="254" y="12" width="94" height="56" rx="8" />
        <rect x="14" y="96" width="70" height="62" rx="8" />
        <rect x="104" y="96" width="130" height="62" rx="8" />
        <rect x="254" y="96" width="94" height="62" rx="8" />
      </g>
      <rect x="254" y="96" width="94" height="62" rx="8" fill="oklch(0.92 0.04 155)" />
      <g stroke="#fff" strokeWidth="14" strokeLinecap="round">
        <line x1="0" y1="82" x2="360" y2="82" />
        <line x1="114" y1="0" x2="114" y2="170" />
        <line x1="244" y1="0" x2="244" y2="170" />
      </g>
      <circle cx="178" cy="82" r="26" fill="var(--color-sos)" opacity="0.15" />
      <circle cx="178" cy="82" r="11" fill="var(--color-sos)" stroke="#fff" strokeWidth="4" />
    </svg>
  )
}
