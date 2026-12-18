import { cn } from '../../lib/cn'

const TINTS = [
  'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  'bg-teal-500/10 text-teal-700 dark:text-teal-300',
  'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  'bg-pink-500/10 text-pink-700 dark:text-pink-300',
  'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300',
]

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

function hash(value: string): number {
  let h = 0
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) | 0
  return Math.abs(h)
}

/** A soft lettered tile, the same colour every time for the same company. */
export function CompanyAvatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center font-semibold tracking-tight',
        TINTS[hash(name.toLowerCase()) % TINTS.length],
        size === 'sm' && 'size-8 rounded-lg text-xs',
        size === 'md' && 'size-10 rounded-xl text-sm',
        size === 'lg' && 'size-14 rounded-2xl text-lg',
      )}
    >
      {initials(name)}
    </span>
  )
}
