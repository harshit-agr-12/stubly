interface CategoryFilterProps {
  value: string
  categories: string[]
  onChange: (value: string) => void
}

export function CategoryFilter({ value, categories, onChange }: CategoryFilterProps) {
  const options = ['All', ...categories]

  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" aria-label="Filter by category">
      {options.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onChange(category)}
          className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
            value === category
              ? 'border-violet-500 bg-violet-500 text-white shadow-lg shadow-violet-500/20'
              : 'border-white/8 bg-white/3 text-slate-400 hover:border-white/15 hover:text-white'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  )
}
