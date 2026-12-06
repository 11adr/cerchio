import { ArrowDown, ArrowUp, CalendarDays, Check, ChevronRight, MessageCircle, UserPlus, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Confirm, Sheet } from '../../components/Sheet'
import { copy } from '../../copy'
import { elder, ME_CAREGIVER } from '../../data/mock'
import type { Contact } from '../../data/types'
import { addDaysKey, ago } from '../../lib/time'
import { contactName, useStore } from '../../store/useStore'

/** Cerchia: richieste di modifica, contatti e ordine degli avvisi (riordinabile), inviti. */
export function Cerchia() {
  const requests = useStore((s) => s.requests)
  const contacts = useStore((s) => s.contacts)
  const mode = useStore((s) => s.settings.mode)
  const approve = useStore((s) => s.approveRequest)
  const decline = useStore((s) => s.declineRequest)
  const t = copy.richieste

  const pending = requests.filter((r) => r.status === 'in-attesa')
  const recent = requests.filter((r) => r.status !== 'in-attesa').slice(0, 6)

  return (
    <div className="px-5 pb-8 flex flex-col gap-4">
      <h1 className="text-2xl font-black">{copy.caregiver.tabs.cerchia}</h1>

      <section aria-labelledby="richieste" className="flex flex-col gap-3">
        <h2 id="richieste" className="section-title">{t.title}</h2>
        <p className="-mt-1 text-sm text-ink-soft">
          {copy.mode[mode]} · {t.intro(elder.shortName)}
        </p>
        {pending.length === 0 && <p className="rounded-[var(--radius-card)] bg-surface-2 p-4 font-semibold text-ink-soft">{t.none}</p>}
        {pending.map((r) => (
          <Card key={r.id} tone="primary" className="animate-rise">
            <p className="text-sm font-bold text-primary-strong">{elder.shortName} · {ago(r.createdAt)}</p>
            <ul className="mt-2 flex flex-col gap-1">
              {r.summary.map((line) => <li key={line} className="font-extrabold leading-snug">{line}</li>)}
            </ul>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="sage" size="md" icon={<Check className="size-5" strokeWidth={3} aria-hidden="true" />} onClick={() => approve(r.id)}>{t.approve}</Button>
              <Button variant="secondary" size="md" icon={<MessageCircle className="size-5" aria-hidden="true" />} onClick={() => decline(r.id)}>{t.decline}</Button>
            </div>
          </Card>
        ))}
        {recent.length > 0 && (
          <>
            <h3 className="mt-2 text-sm font-bold text-ink-soft">{t.recent}</h3>
            <ul className="flex flex-col divide-y divide-line rounded-[var(--radius-card)] border border-line/70 bg-surface shadow-card">
              {recent.map((r) => (
                <li key={r.id} className="px-4 py-3">
                  <p className="font-bold leading-snug">{r.summary.join(' · ')}</p>
                  <p className="text-sm text-ink-soft">{contactName(contacts, r.by ?? 'anziano')} · {t.statuses[r.status]} · {ago(r.decidedAt ?? r.createdAt)}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <Contacts />
    </div>
  )
}

function Contacts() {
  const contacts = useStore((s) => s.contacts)
  const reorder = useStore((s) => s.reorderContacts)
  const remove = useStore((s) => s.removeContact)
  const [inviting, setInviting] = useState(false)
  const [removing, setRemoving] = useState<Contact | null>(null)
  const t = copy.richieste

  const ordered = contacts.filter((c) => c.kind !== 'esterno')
  const externals = contacts.filter((c) => c.kind === 'esterno')
  const move = (i: number, d: -1 | 1) => {
    const ids = ordered.map((c) => c.id)
    ;[ids[i], ids[i + d]] = [ids[i + d], ids[i]]
    reorder([...ids, ...externals.map((c) => c.id)])
  }

  return (
    <section aria-labelledby="contatti" className="flex flex-col gap-2">
      <h2 id="contatti" className="mt-4 section-title">{t.contacts}</h2>
      <p className="-mt-1 text-sm text-ink-soft">{t.contactsHint}</p>
      <ol className="flex flex-col gap-1.5">
        {ordered.map((c, i) => (
          <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-surface border border-line/70 shadow-card pl-3 pr-1.5 py-2 animate-fade">
            <span className="grid place-items-center size-8 rounded-full bg-primary text-white text-sm font-black shrink-0">{i + 1}</span>
            <span className="flex-1 min-w-0">
              <span className="block font-bold truncate">{c.name}{c.id === ME_CAREGIVER && <span className="font-semibold text-ink-soft"> ({copy.common.you})</span>}</span>
              <span className="block text-xs font-semibold text-ink-soft truncate">{c.relation}{c.note ? ` · ${c.note}` : ''}</span>
            </span>
            <span className="flex items-center">
              <IconBtn label={t.moveUp(c.name)} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-4.5" /></IconBtn>
              <IconBtn label={t.moveDown(c.name)} disabled={i === ordered.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-4.5" /></IconBtn>
              {!c.isPrimary && <IconBtn label={t.remove(c.name)} onClick={() => setRemoving(c)}><X className="size-4.5" /></IconBtn>}
            </span>
          </li>
        ))}
      </ol>
      {externals.map((c) => (
        <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-dashed border-amber/40 bg-amber-soft/50 pl-3 pr-1.5 py-2">
          <span className="grid place-items-center size-8 rounded-full bg-amber-soft text-amber text-sm font-black shrink-0">{c.name[0]}</span>
          <span className="flex-1 min-w-0">
            <span className="block font-bold">{c.name}</span>
            <span className="block text-xs font-semibold text-ink-soft">{t.externalFirst(c.name)}</span>
          </span>
          <IconBtn label={t.remove(c.name)} onClick={() => setRemoving(c)}><X className="size-4.5" /></IconBtn>
        </div>
      ))}
      {externals.map((c) => (
        <Link key={c.id} to="/caregiver/cerchia/turni" className="flex items-center gap-3 rounded-2xl bg-surface border border-line/70 shadow-card px-3 py-3 hover:border-primary-tint">
          <span className="grid place-items-center size-8 rounded-full bg-accent-50 text-primary shrink-0"><CalendarDays className="size-4.5" aria-hidden="true" /></span>
          <span className="flex-1 min-w-0">
            <span className="block font-bold">{t.shifts(c.name)}</span>
            <span className="block text-xs font-semibold text-ink-soft">{t.shiftsHint}</span>
          </span>
          <ChevronRight className="size-5 text-ink-soft" aria-hidden="true" />
        </Link>
      ))}
      <Button variant="secondary" size="md" block className="mt-2" icon={<UserPlus className="size-5" aria-hidden="true" />} onClick={() => setInviting(true)}>
        {t.invite}
      </Button>
      {inviting && <Invite onClose={() => setInviting(false)} />}
      {removing && (
        <Confirm
          text={t.removeConfirm(removing.name)}
          yes={t.removeYes}
          danger
          onNo={() => setRemoving(null)}
          onYes={() => { remove(removing.id); setRemoving(null) }}
        />
      )}
    </section>
  )
}

function IconBtn({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="size-11 grid place-items-center rounded-full text-ink-soft hover:bg-surface-2 hover:text-ink disabled:opacity-30">
      {children}
    </button>
  )
}

type Kind = 'familiare' | 'esterno' | 'sms'

function Invite({ onClose }: { onClose: () => void }) {
  const add = useStore((s) => s.addContact)
  const [kind, setKind] = useState<Kind | null>(null)
  const [name, setName] = useState('')
  const [relation, setRelation] = useState('')
  const [phone, setPhone] = useState('')
  const [until, setUntil] = useState(addDaysKey(90))
  const [done, setDone] = useState<string | null>(null)
  const t = copy.richieste
  const input = 'w-full min-h-12 rounded-2xl border border-line bg-surface px-4 text-base font-semibold focus:border-primary outline-none'

  const send = () => {
    if (!kind) return
    add(
      {
        name: name.trim(),
        relation: relation.trim() || t.kinds[kind].name.toLowerCase(),
        kind: kind === 'esterno' ? 'esterno' : kind === 'sms' ? 'vicino' : 'familiare',
        channel: kind === 'sms' ? 'sms' : 'app',
        phone: phone.trim() || '+39 333 000 0000',
        note: kind === 'sms' ? 'Senza app' : kind === 'esterno' ? 'A turni' : undefined,
        accessUntil: kind === 'esterno' ? until : undefined,
        availability: kind === 'esterno' ? [] : undefined,
      },
      kind === 'sms' ? 'avvisi' : 'tutto',
    )
    setDone(name.trim())
  }

  return (
    <Sheet title={done ? t.invited(done) : t.inviteTitle} onClose={onClose}>
      {done ? (
        <div className="flex flex-col gap-4">
          <p className="text-lg text-ink-soft">{t.invitedSub(kind === 'sms')}</p>
          <p className="text-sm text-ink-soft">{t.elderInfo}</p>
          <Button size="lg" block onClick={onClose}>{copy.common.done}</Button>
        </div>
      ) : !kind ? (
        <div className="flex flex-col gap-2">
          <p className="text-ink-soft mb-1">{t.inviteIntro}</p>
          {(['familiare', 'esterno', 'sms'] as Kind[]).map((k) => (
            <button key={k} type="button" onClick={() => setKind(k)} className="text-left rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card p-4 hover:border-primary-tint">
              <span className="block text-lg font-extrabold">{t.kinds[k].name}</span>
              <span className="block text-ink-soft leading-snug">{t.kinds[k].desc}</span>
            </button>
          ))}
        </div>
      ) : (
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (name.trim()) send() }}>
          <p className="font-bold text-primary">{t.kinds[kind].name}</p>
          <label className="flex flex-col gap-1 font-bold">{t.name}<input className={input} value={name} onChange={(e) => setName(e.target.value)} autoFocus /></label>
          <label className="flex flex-col gap-1 font-bold">{t.relation}<input className={input} value={relation} placeholder={t.relationPlaceholder[kind]} onChange={(e) => setRelation(e.target.value)} /></label>
          <label className="flex flex-col gap-1 font-bold">{t.phone}<input className={input} type="tel" value={phone} placeholder="+39" onChange={(e) => setPhone(e.target.value)} /></label>
          {kind === 'esterno' && (
            <label className="flex flex-col gap-1 font-bold">{t.accessUntil}<input className={input} type="date" min={addDaysKey(1)} value={until} onChange={(e) => setUntil(e.target.value)} /></label>
          )}
          <Button type="submit" size="lg" block className="mt-2" disabled={!name.trim()}>{t.sendInvite}</Button>
          <Button variant="ghost" size="md" block onClick={() => setKind(null)}>{copy.common.back}</Button>
        </form>
      )}
    </Sheet>
  )
}
