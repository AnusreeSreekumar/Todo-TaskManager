import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import TaskTable from "@/components/TaskTable";
import TaskFilters from "@/components/TaskFilters";
import Pagination from "@/components/Pagination";
import CreateTaskModal from "@/components/CreateTaskModal";
import useTasks from "@/hooks/useTasks";

function AllTasks() {
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    category: "",
    search: "",
    page: 1,
    limit: 10,
  });
  const [isOpen, setIsOpen] = useState(false);

  const handleFilterChange = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const { tasks, pagination, loading, refreshing, error, refetch } =
    useTasks(filters);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-zinc-500">
        <span className="h-4 w-4 mr-2.5 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        Loading tasks...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            All Tasks
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            View and manage all tasks across your workspace.
          </p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-sm transition cursor-pointer"
          onClick={() => setIsOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Create Tasks
        </button>
      </div>

      <TaskFilters
        filters={filters}
        onChange={handleFilterChange}
        showStatus
        refreshing={refreshing}
      />

      <TaskTable tasks={tasks} onTaskUpdated={refetch} />

      <Pagination
        pagination={pagination}
        onPageChange={(page) => handleFilterChange({ page })}
      />

      {isOpen && (
        <CreateTaskModal
          onClose={() => setIsOpen(false)}
          onSuccess={refetch}
        />
      )}
    </div>
  );
}

export default AllTasks;
