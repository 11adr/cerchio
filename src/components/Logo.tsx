/** Logo provvisorio: un cerchio con un piccolo punto, come qualcuno che si unisce. */
export function Logo({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="18" fill="none" stroke="var(--color-primary)" strokeWidth="7" />
      <circle cx="32" cy="14" r="5" fill="var(--color-primary-tint)" />
    </svg>
  )
}
