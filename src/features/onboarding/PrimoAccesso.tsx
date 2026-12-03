import { ArrowDown, ArrowUp, Check, ChevronLeft, MessageSquareText, Pill, Plus, ScanLine, Smartphone, Trash2, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Logo } from '../../components/Logo'
import { copy } from '../../copy'
import { contacts as mockContacts, elder, meds as mockMeds } from '../../data/mock'
import type { Contact, Med, Mode } from '../../data/types'
import { prettyTime } from '../../lib/time'
import { useStore } from '../../store/useStore'

const t = copy.onboarding
const STEPS = 8 // account → … → farmaci; poi «La cerchia è attiva»
const input = 'w-full min-h-14 rounded-2xl border border-line bg-surface px-4 text-lg font-semibold shadow-card focus:border-primary outline-none'

/**
 * Primo accesso, dal telefono del caregiver con l'anziano accanto.
 * I campi sono già compilati con i dati di Maria, così la demo scorre veloce.
 */
export function PrimoAccesso() {
  const navigate = useNavigate()
  const complete = useStore((s) => s.completeOnboarding)
  const [step, setStep] = useState(0)
  const [me, setMe] = useState({ name: 'Giulia', phone: '+39 333 000 0001' })
  const [person, setPerson] = useState({ name: elder.name, calls: elder.familyName })
  const [linked, setLinked] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [mode, setMode] = useState<Mode>('autonoma')
  const [others, setOthers] = useState<Contact[]>(mockContacts.filter((c) => !c.isPrimary))
  const [time, setTime] = useState('09:00')
  const [meds, setMeds] = useState<Med[]>(mockMeds)

  const primary = mockContacts.find((c) => c.isPrimary)!
  const canNext = [
    me.name.trim().length > 0,
    person.name.trim().length > 0,
    linked,
    agreed,
    true,
    true,
    true,
    true,
  ][step]

  const finish = () => {
    complete({ mode, checkinTime: time, meds, contacts: [{ ...primary, name: me.name.trim() || primary.name, phone: me.phone }, ...others] })
    navigate('/caregiver')
  }

  if (step === STEPS) {
    return (
      <main className="flex-1 flex flex-col px-6 pb-8 pt-[max(2.5rem,env(safe-area-inset-top))] bg-gradient-to-b from-accent-50 to-bg">
        <div className="flex-1 flex flex-col justify-center gap-5 animate-rise" role="status">
          <Logo size={72} />
          <h1 className="text-[2.2rem] leading-tight font-black">{t.done.title}</h1>
          <p className="text-lg text-ink-soft">{t.done.sub}</p>
          <ul className="mt-2 rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card divide-y divide-line">
            {[t.done.summaryMode(copy.mode[mode]), t.done.summaryTime(prettyTime(time)), t.done.summaryContacts(others.length + 1), t.done.summaryMeds(meds.length)].map((x) => (
              <li key={x} className="flex items-center gap-3 px-4 py-3 font-bold">
                <Check className="size-5 text-sage" strokeWidth={3} aria-hidden="true" />{x}
              </li>
            ))}
          </ul>
        </div>
        <Button size="xl" block onClick={finish}>{t.done.go}</Button>
      </main>
    )
  }

  return (
    <main className="flex-1 flex flex-col">
      <header className="px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
        <div className="flex items-center gap-2 pr-10">
          <button
            type="button"
            onClick={() => (step === 0 ? navigate('/') : setStep(step - 1))}
            className="size-12 grid place-items-center rounded-full hover:bg-surface-2"
            aria-label={copy.common.back}
          >
            <ChevronLeft className="size-7" strokeWidth={2.5} />
          </button>
          <p className="text-sm font-bold text-ink-soft">{t.step(step + 1, STEPS)}</p>
        </div>
        <div className="mx-3 mt-1 h-1.5 rounded-full bg-accent-100 overflow-hidden" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS} aria-valuenow={step + 1} aria-label={t.title}>
          <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${((step + 1) / STEPS) * 100}%` }} />
        </div>
      </header>

      <div className="flex-1 px-5 pt-4 pb-6 flex flex-col gap-4 animate-fade" key={step}>
        {step === 0 && (
          <Step title={t.account.title} intro={t.account.intro}>
            <Field label={t.account.name}><input className={input} value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} /></Field>
            <Field label={t.account.phone}><input className={input} type="tel" value={me.phone} onChange={(e) => setMe({ ...me, phone: e.target.value })} /></Field>
          </Step>
        )}

        {step === 1 && (
          <Step title={t.circle.title} intro={t.circle.intro}>
            <Field label={t.circle.name}><input className={input} value={person.name} onChange={(e) => setPerson({ ...person, name: e.target.value })} /></Field>
            <Field label={t.circle.calls}><input className={input} value={person.calls} placeholder={t.circle.callsPlaceholder} onChange={(e) => setPerson({ ...person, calls: e.target.value })} /></Field>
          </Step>
        )}

        {step === 2 && (
          <Step title={t.link.title} intro={t.link.intro}>
            <div className="self-center mt-2 rounded-[2rem] bg-surface border border-line/70 shadow-pop p-5">
              {linked ? (
                <div className="size-52 grid place-items-center text-center animate-rise">
                  <div className="flex flex-col items-center gap-3">
                    <span className="grid place-items-center size-16 rounded-full bg-sage text-white"><Check className="size-8" strokeWidth={3} aria-hidden="true" /></span>
                    <p className="font-extrabold">{t.link.linked}</p>
                  </div>
                </div>
              ) : (
                <FakeQr />
              )}
            </div>
            {!linked && (
              <Button variant="secondary" size="lg" block icon={<ScanLine className="size-6" aria-hidden="true" />} onClick={() => setLinked(true)}>
                {t.link.simulate}
              </Button>
            )}
          </Step>
        )}

        {step === 3 && (
          <Step title={t.consent.title} intro={t.consent.intro}>
            {/* Il telefono di Maria, in miniatura */}
            <div className="mx-auto w-full max-w-72 rounded-[2.2rem] border-[7px] border-ink bg-bg p-5 shadow-pop">
              <p className="flex items-center gap-2 text-xs font-bold text-ink-soft"><Smartphone className="size-3.5" aria-hidden="true" />{elder.shortName}</p>
              <Logo size={36} className="mt-3" />
              <p className="mt-3 text-lg font-black leading-snug">{t.consent.phoneTitle.replace('Giulia', me.name || 'Giulia')}</p>
              <p className="mt-2 text-sm text-ink-soft leading-snug">{t.consent.phoneBody}</p>
              {agreed ? (
                <p className="mt-4 flex items-center gap-2 font-extrabold text-sage-ink animate-rise"><Check className="size-5" strokeWidth={3} aria-hidden="true" />{t.consent.agreed}</p>
              ) : (
                <Button size="md" block className="mt-4" onClick={() => setAgreed(true)}>{t.consent.agree}</Button>
              )}
            </div>
          </Step>
        )}

        {step === 4 && (
          <Step title={t.mode.title} intro={t.mode.intro}>
            <div className="flex flex-col gap-3" role="radiogroup" aria-label={t.mode.title}>
              {(['autonoma', 'assistita'] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={() => setMode(m)}
                  className={`text-left rounded-[var(--radius-card)] p-5 border-2 transition ${mode === m ? 'border-primary bg-accent-50' : 'border-line bg-surface shadow-card'}`}
                >
                  <span className="flex items-center justify-between">
                    <span className="text-xl font-black">{t.mode[m].title}</span>
                    <span className={`grid place-items-center size-7 rounded-full border-2 ${mode === m ? 'border-primary bg-primary text-white' : 'border-line'}`} aria-hidden="true">
                      {mode === m && <Check className="size-4" strokeWidth={3} />}
                    </span>
                  </span>
                  <span className="mt-1 block text-ink-soft leading-snug">{t.mode[m].desc}</span>
                </button>
              ))}
            </div>
            <p className="text-sm text-ink-soft">{t.mode.always}</p>
          </Step>
        )}

        {step === 5 && <ContactsStep me={me.name || primary.name} others={others} setOthers={setOthers} />}

        {step === 6 && (
          <Step title={t.time.title} intro={t.time.intro}>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.time.title}>
              {['08:00', '08:30', '09:00', '09:30', '10:00', '10:30'].map((x) => (
                <button key={x} type="button" role="radio" aria-checked={time === x} onClick={() => setTime(x)} className={`min-h-16 rounded-2xl border-2 text-xl font-black ${time === x ? 'border-primary bg-accent-50 text-primary-strong' : 'border-line bg-surface'}`}>
                  {prettyTime(x)}
                </button>
              ))}
            </div>
            <Field label={t.time.other}><input className={input} type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
          </Step>
        )}

        {step === 7 && <MedsStep meds={meds} setMeds={setMeds} />}
      </div>

      <div className="sticky bottom-0 bg-bg/95 backdrop-blur px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-line flex flex-col gap-1">
        <Button size="lg" block disabled={!canNext} onClick={() => setStep(step + 1)}>{t.next}</Button>
        {step === 7 && <Button variant="ghost" size="md" block onClick={() => { setMeds([]); setStep(STEPS) }}>{t.skip}</Button>}
      </div>
    </main>
  )
}

function Step({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <>
      <div>
        <h1 className="text-[1.8rem] leading-tight font-black">{title}</h1>
        <p className="mt-1 text-lg text-ink-soft">{intro}</p>
      </div>
      {children}
    </>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="flex flex-col gap-1.5 font-bold">{label}{children}</label>
}

/** QR finto, disegnato: nessuna immagine esterna. */
function FakeQr() {
  const n = 21
  const cells: [number, number][] = []
  let seed = 7
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    seed = (seed * 9301 + 49297) % 233280
    const finder = (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7)
    if (!finder && seed / 233280 > 0.52) cells.push([x, y])
  }
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" rx="1.6" fill="var(--color-ink)" />
      <rect x={x + 1} y={y + 1} width="5" height="5" rx="1.1" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.8" fill="var(--color-primary)" />
    </g>
  )
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="size-52" role="img" aria-label={copy.onboarding.link.qrAlt}>
      {cells.map(([x, y]) => <rect key={`${x}.${y}`} x={x + 0.08} y={y + 0.08} width="0.84" height="0.84" rx="0.25" fill="var(--color-ink)" />)}
      {finder(0, 0)}{finder(n - 7, 0)}{finder(0, n - 7)}
    </svg>
  )
}

function ContactsStep({ me, others, setOthers }: { me: string; others: Contact[]; setOthers: (c: Contact[]) => void }) {
  const [name, setName] = useState('')
  const [relation, setRelation] = useState('')
  const [sms, setSms] = useState(false)
  const ordered = others.filter((c) => c.kind !== 'esterno')
  const ext = others.filter((c) => c.kind === 'esterno')
  const move = (i: number, d: -1 | 1) => {
    const x = [...ordered]
    ;[x[i], x[i + d]] = [x[i + d], x[i]]
    setOthers([...x, ...ext])
  }
  const btn = 'size-10 grid place-items-center rounded-full text-ink-soft hover:bg-surface-2 disabled:opacity-30'

  return (
    <Step title={t.contacts.title} intro={t.contacts.intro}>
      <ol className="flex flex-col gap-1.5">
        <li className="flex items-center gap-3 rounded-2xl bg-accent-50 border border-accent-100 px-3 py-2.5">
          <span className="grid place-items-center size-8 rounded-full bg-primary text-white text-sm font-black">1</span>
          <span className="flex-1 font-bold">{me} <span className="font-semibold text-ink-soft">({copy.common.you})</span></span>
        </li>
        {ordered.map((c, i) => (
          <li key={c.id} className="flex items-center gap-2 rounded-2xl bg-surface border border-line/70 shadow-card pl-3 pr-1 py-1.5">
            <span className="grid place-items-center size-8 rounded-full bg-primary text-white text-sm font-black">{i + 2}</span>
            <span className="flex-1 min-w-0">
              <span className="block font-bold truncate">{c.name}</span>
              <span className="block text-xs font-semibold text-ink-soft truncate">{c.relation}{c.channel === 'sms' ? ` · ${t.contacts.sms}` : ''}</span>
            </span>
            <button type="button" className={btn} disabled={i === 0} onClick={() => move(i, -1)} aria-label={copy.richieste.moveUp(c.name)}><ArrowUp className="size-4.5" /></button>
            <button type="button" className={btn} disabled={i === ordered.length - 1} onClick={() => move(i, 1)} aria-label={copy.richieste.moveDown(c.name)}><ArrowDown className="size-4.5" /></button>
            <button type="button" className={btn} onClick={() => setOthers(others.filter((x) => x.id !== c.id))} aria-label={copy.richieste.remove(c.name)}><X className="size-4.5" /></button>
          </li>
        ))}
        {ext.map((c) => (
          <li key={c.id} className="flex items-center gap-2 rounded-2xl border border-dashed border-amber/40 bg-amber-soft/50 pl-3 pr-1 py-1.5">
            <span className="flex-1 min-w-0">
              <span className="block font-bold">{c.name}</span>
              <span className="block text-xs font-semibold text-ink-soft">{c.relation} · {t.contacts.external}</span>
            </span>
            <button type="button" className={btn} onClick={() => setOthers(others.filter((x) => x.id !== c.id))} aria-label={copy.richieste.remove(c.name)}><X className="size-4.5" /></button>
          </li>
        ))}
      </ol>
      <Card tone="soft">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!name.trim()) return
            const c: Contact = {
              id: `${name.trim().toLowerCase().replace(/[^a-z]/g, '')}-${Date.now().toString(36)}`,
              name: name.trim(),
              relation: relation.trim() || 'contatto',
              kind: sms ? 'vicino' : 'familiare',
              channel: sms ? 'sms' : 'app',
              phone: '+39 333 000 0000',
            }
            setOthers([...ordered, c, ...ext])
            setName(''); setRelation(''); setSms(false)
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            <input aria-label={t.contacts.namePlaceholder} placeholder={t.contacts.namePlaceholder} value={name} onChange={(e) => setName(e.target.value)} className="min-w-0 min-h-12 rounded-2xl border border-line bg-surface px-3 font-semibold" />
            <input aria-label={t.contacts.relationPlaceholder} placeholder={t.contacts.relationPlaceholder} value={relation} onChange={(e) => setRelation(e.target.value)} className="min-w-0 min-h-12 rounded-2xl border border-line bg-surface px-3 font-semibold" />
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-pressed={sms} onClick={() => setSms(!sms)} className={`flex-1 flex items-center gap-2 min-h-12 rounded-2xl px-3 font-bold border ${sms ? 'border-primary bg-accent-50 text-primary-strong' : 'border-line bg-surface text-ink-soft'}`}>
              <MessageSquareText className="size-4.5" aria-hidden="true" />{t.contacts.sms}
            </button>
            <Button type="submit" size="md" icon={<Plus className="size-5" aria-hidden="true" />} disabled={!name.trim()}>{t.contacts.add}</Button>
          </div>
        </form>
      </Card>
    </Step>
  )
}

function MedsStep({ meds, setMeds }: { meds: Med[]; setMeds: (m: Med[]) => void }) {
  const [name, setName] = useState('')
  const [time, setTime] = useState('12:00')
  const ci = copy.impostazioni
  return (
    <Step title={t.meds.title} intro={t.meds.intro}>
      <ul className="rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card divide-y divide-line">
        {meds.length === 0 && <li className="p-4 text-ink-soft">{ci.medsEmpty}</li>}
        {meds.map((m) => (
          <li key={m.id} className="flex items-center gap-3 pl-4 pr-1.5 py-2">
            <Pill className="size-5 text-primary shrink-0" aria-hidden="true" />
            <span className="flex-1"><span className="block font-bold">{m.name}</span><span className="block text-sm text-ink-soft">{prettyTime(m.time)}</span></span>
            <button type="button" onClick={() => setMeds(meds.filter((x) => x.id !== m.id))} className="size-11 grid place-items-center rounded-full text-ink-soft hover:bg-surface-2" aria-label={ci.medRemove(m.name)}>
              <Trash2 className="size-4.5" />
            </button>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          setMeds([...meds, { id: `m-${Date.now()}`, name: name.trim(), time }].sort((a, b) => a.time.localeCompare(b.time)))
          setName('')
        }}
      >
        <input aria-label={ci.medName} placeholder={ci.medNamePlaceholder} value={name} onChange={(e) => setName(e.target.value)} className="flex-1 min-w-0 min-h-12 rounded-2xl border border-line bg-surface px-3 font-semibold" />
        <input aria-label={ci.medTime} type="time" value={time} onChange={(e) => setTime(e.target.value)} className="min-h-12 rounded-2xl border border-line bg-surface px-2 font-bold" />
        <button type="submit" disabled={!name.trim()} className="size-12 shrink-0 grid place-items-center rounded-2xl bg-primary text-white disabled:opacity-40" aria-label={ci.medAdd}>
          <Plus className="size-5" />
        </button>
      </form>
    </Step>
  )
}
