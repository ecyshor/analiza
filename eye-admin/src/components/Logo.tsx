import clsx from 'clsx'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5', className)}>
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#3355D6" />
        <rect x="7" y="17" width="4" height="8" rx="1" fill="white" />
        <rect x="14" y="12" width="4" height="13" rx="1" fill="white" />
        <rect x="21" y="7" width="4" height="18" rx="1" fill="white" />
      </svg>
      <span className="text-lg font-semibold text-neutral-100">Analiza</span>
    </span>
  )
}
