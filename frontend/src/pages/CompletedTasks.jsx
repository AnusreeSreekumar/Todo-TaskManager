import { useCallback, useState } from "react";
import TaskTable from "@/components/TaskTable";
import TaskFilters from "@/components/TaskFilters";
import Pagination from "@/components/Pagination";
import useTasks from "@/hooks/useTasks";

function CompletedTasks() {
  const [filters, setFilters] = useState({
    status: "Completed",
    priority: "",
    category: "",
    search: "",
    page: 1,
    limit: 10,
  });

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
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Completed Tasks
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Tasks that have been finished and marked as completed.
        </p>
      </div>

      <TaskFilters
        filters={filters}
        onChange={handleFilterChange}
        refreshing={refreshing}
      />

      <TaskTable tasks={tasks} onTaskUpdated={refetch} />

      <Pagination
        pagination={pagination}
        onPageChange={(page) => handleFilterChange({ page })}
      />
    </div>
  );
}

export default CompletedTasks;
