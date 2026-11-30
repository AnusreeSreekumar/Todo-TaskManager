import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";

function TaskFilters({
  filters,
  onChange,
  showStatus = false,
  refreshing = false,
}) {
  const [searchInput, setSearchInput] = useState(filters.search || "");

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== (filters.search || "")) {
        onChange({ search: searchInput, page: 1 });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, filters.search, onChange]);

  const hasActiveFilters =
    Boolean(searchInput) ||
    Boolean(filters.priority) ||
    Boolean(filters.category) ||
    (showStatus && Boolean(filters.status));

  function handleReset() {
    setSearchInput("");
    onChange({
      search: "",
      priority: "",
      category: "",
      ...(showStatus ? { status: "" } : {}),
      page: 1,
    });
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white p-3.5 rounded-xl border border-zinc-200 shadow-sm">
      <div className="relative flex-1">
        <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search tasks by name or description..."
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50/50 pl-9 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {showStatus && (
          <select
            value={filters.status || ""}
            onChange={(e) => onChange({ status: e.target.value, page: 1 })}
            aria-label="Filter by status"
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Todo">Todo</option>
            <option value="In-Progress">In-Progress</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
          </select>
        )}

        <select
          value={filters.priority || ""}
          onChange={(e) => onChange({ priority: e.target.value, page: 1 })}
          aria-label="Filter by priority"
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
        >
          <option value="">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={filters.category || ""}
          onChange={(e) => onChange({ category: e.target.value, page: 1 })}
          aria-label="Filter by category"
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
        >
          <option value="">All Categories</option>
          <option value="Personal">Personal</option>
          <option value="Professional">Professional</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}

        {refreshing && (
          <span
            className="h-4 w-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"
            title="Refreshing..."
          />
        )}
      </div>
    </div>
  );
}

export default TaskFilters;
