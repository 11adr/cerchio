import type { HTMLAttributes, ReactNode } from 'react'

type Tone = 'plain' | 'soft' | 'sage' | 'primary' | 'amber'

const tones: Record<Tone, string> = {
  plain: 'bg-surface border border-line',
  soft: 'bg-surface-2',
  sage: 'bg-sage-soft',
  primary: 'bg-primary-soft',
  amber: 'bg-amber-soft',
}

export function Card({
  tone = 'plain',
  className = '',
  children,
  ...rest
}: { tone?: Tone; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-[var(--radius-card)] p-5 ${tones[tone]} ${className}`} {...rest}>
      {children}
    </div>
  )
}
