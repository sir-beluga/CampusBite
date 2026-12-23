export default function CategoryFilter({ categories, selected, onSelect }) {
  const allCategories = ["All", ...categories.map((c) => c.category_name)];

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
      {allCategories.map((name) => {
        const active = selected === name;
        return (
          <button
            key={name}
            type="button"
            onClick={() => onSelect(name)}
            aria-pressed={active}
            className={`cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
              active
                ? "bg-brand-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
