import clsx from 'clsx'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5', className)}>
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="13.7" fill="none" stroke="#EB5E28" strokeWidth="4.6" />
        <circle cx="16" cy="16" r="7.95" fill="none" stroke="#EB5E28" strokeWidth="3.1" />
        <circle cx="16" cy="16" r="3.8" fill="#EB5E28" />
      </svg>
      <span className="text-lg font-semibold text-neutral-100">Analiza</span>
    </span>
  )
}
