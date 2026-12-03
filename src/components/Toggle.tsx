import { Lock } from 'lucide-react'

/** Interruttore grande e accessibile. `locked`: sempre acceso, non si può spegnere (es. SOS). */
export function Toggle({
  checked,
  onChange,
  label,
  locked,
  disabled,
}: {
  checked: boolean
  onChange?: (v: boolean) => void
  label: string
  locked?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={locked || disabled}
      onClick={() => !locked && !disabled && onChange?.(!checked)}
      className={`relative shrink-0 h-12 w-[4.5rem] rounded-full transition-colors duration-200 ${checked ? 'bg-primary' : 'bg-accent-200/70'} ${locked || disabled ? 'cursor-not-allowed' : ''} ${disabled ? 'opacity-50' : ''}`}
    >
      <span
        className={`absolute top-1 left-1 grid place-items-center size-10 rounded-full bg-white shadow-[0_1px_3px_oklch(0.25_0.03_266/0.25)] transition-transform duration-200 ${checked ? 'translate-x-6' : ''}`}
      >
        {locked && <Lock className="size-4 text-primary" aria-hidden="true" />}
      </span>
    </button>
  )
}
