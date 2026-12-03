import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'secondary' | 'ghost' | 'sage' | 'sos' | 'sos-light' | 'quiet'
type Size = 'xl' | 'lg' | 'md'

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-strong active:bg-primary-strong shadow-accent',
  secondary: 'bg-surface text-ink border border-line shadow-card hover:border-primary-tint',
  ghost: 'bg-transparent text-primary-strong hover:bg-primary-soft',
  quiet: 'bg-surface-2 text-ink hover:bg-accent-100',
  sage: 'bg-sage text-white hover:bg-sage-ink',
  sos: 'bg-sos text-white hover:bg-sos-deep',
  'sos-light': 'bg-white text-sos-deep hover:bg-sos-soft',
}

const sizes: Record<Size, string> = {
  xl: 'min-h-20 px-6 text-2xl font-extrabold rounded-[var(--radius-card)]',
  lg: 'min-h-16 px-6 text-xl font-bold rounded-[var(--radius-btn)]',
  md: 'min-h-12 px-5 text-base font-bold rounded-[var(--radius-btn)]',
}

interface Common {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  block?: boolean
  className?: string
  children: ReactNode
}

const cls = ({ variant = 'primary', size = 'lg', block, className = '' }: Common) =>
  `inline-flex items-center justify-center gap-3 select-none transition duration-150 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 ${variants[variant]} ${sizes[size]} ${block ? 'w-full' : ''} ${className}`

export function Button(props: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { variant, size, icon, block, className, children, type = 'button', ...rest } = props
  return (
    <button type={type} className={cls({ variant, size, block, className, children })} {...rest}>
      {icon}
      <span>{children}</span>
    </button>
  )
}

export function ButtonLink(props: Common & { to: string; 'aria-label'?: string }) {
  const { variant, size, icon, block, className, children, to } = props
  return (
    <Link to={to} aria-label={props['aria-label']} className={cls({ variant, size, block, className, children })}>
      {icon}
      <span>{children}</span>
    </Link>
  )
}
