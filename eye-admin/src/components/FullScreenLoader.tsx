export function FullScreenLoader({ message }: { message?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#141415]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-accent-500" />
        {message && <p className="text-sm text-neutral-400">{message}</p>}
      </div>
    </div>
  )
}
