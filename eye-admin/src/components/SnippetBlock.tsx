import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { installSnippet } from '../hooks/domains'

export function SnippetBlock({
  tenantId,
  code,
  label = 'Paste this snippet into the <head> of your website'
}: {
  tenantId?: string
  code?: string
  label?: string
}) {
  const [copied, setCopied] = useState(false)
  const snippet = code ?? installSnippet(tenantId)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="relative min-w-0 max-w-full rounded-lg border border-white/10 bg-[#141415] p-4 font-mono text-sm text-neutral-200">
      <p className="mb-2 pr-24 text-xs text-neutral-500">{label}</p>
      <pre className="max-w-full overflow-x-auto whitespace-pre"><code>{snippet}</code></pre>
      <button
        type="button"
        onClick={handleCopy}
        className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-neutral-300 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/60"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            Copy
          </>
        )}
      </button>
    </div>
  )
}
