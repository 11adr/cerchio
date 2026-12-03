import type { HTMLAttributes, ReactNode } from 'react'

type Tone = 'plain' | 'soft' | 'sage' | 'primary' | 'amber'

const tones: Record<Tone, string> = {
  plain: 'bg-surface border border-line/70 shadow-card',
  soft: 'bg-surface-2',
  sage: 'bg-sage-soft border border-sage/10',
  primary: 'bg-accent-50 border border-accent-100',
  amber: 'bg-amber-soft border border-amber/10',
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
