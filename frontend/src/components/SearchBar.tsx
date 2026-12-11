import { Search } from 'lucide-react'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <label className="relative block flex-1">
      <span className="sr-only">Search events</span>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search event name or venue"
        className="h-12 w-full rounded-xl border border-white/8 bg-[#151b2e] pl-12 pr-4 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-violet-500/60 focus:ring-4 focus:ring-violet-500/10"
      />
    </label>
  )
}
