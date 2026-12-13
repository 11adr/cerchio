import { Phone } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ScreenHeader } from '../../components/ScreenHeader'
import { copy } from '../../copy'
import { useStore } from '../../store/useStore'
import { Conferma } from './Conferma'

/** Non sto bene → Vuoi essere chiamato? */
export function NonStoBene() {
  const navigate = useNavigate()
  const checkIn = useStore((s) => s.checkIn)
  const t = copy.anziano.nonBene

  const answer = (wantsCall: boolean) => {
    checkIn('non-bene', wantsCall)
    navigate(`/anziano/non-bene/fatto${wantsCall ? '?chiamata=1' : ''}`, { replace: true })
  }

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader back="/anziano" />
      <div className="flex-1 flex flex-col px-6 pb-8">
        <div className="flex-1 flex flex-col justify-center">
          <p className="text-xl text-ink-soft font-semibold">{t.title}</p>
          <h1 className="mt-2 text-[2rem] leading-tight font-semibold">{t.question}</h1>
        </div>
        <div className="flex flex-col gap-3">
          <Button size="xl" block icon={<Phone className="size-7" aria-hidden="true" />} onClick={() => answer(true)}>
            {t.yes}
          </Button>
          <Button variant="secondary" size="lg" block onClick={() => answer(false)}>
            {t.no}
          </Button>
        </div>
      </div>
    </main>
  )
}

export function NonStoBeneFatto() {
  const [params] = useSearchParams()
  const contacts = useStore((s) => s.contacts)
  const t = copy.anziano.nonBene
  const who = contacts[0]?.name ?? ''
  return params.get('chiamata') ? (
    <Conferma title={t.confirmYesTitle(who)} sub={t.confirmYesSub} spoken={t.confirmYesSpeak(who)} />
  ) : (
    <Conferma title={t.confirmNoTitle} sub={t.confirmNoSub} spoken={t.confirmNoSpeak} tone="soft" />
  )
}
