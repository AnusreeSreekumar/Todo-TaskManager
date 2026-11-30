import { useCallback, useEffect, useState } from "react";
import { getTasks } from "@/api/tasksApi";

const defaultPagination = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

function useTasks(filters = {}) {
  const normalized =
    typeof filters === "string" ? { status: filters } : filters;

  const status = normalized.status || "";
  const priority = normalized.priority || "";
  const category = normalized.category || "";
  const search = normalized.search || "";
  const page = normalized.page || 1;
  const limit = normalized.limit || 10;

  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(defaultPagination);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = useCallback(() => {
    setRefreshing(true);
    setRefreshKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getTasks(
      { status, priority, category, search, page, limit },
      controller.signal
    )
      .then((data) => {
        setError("");
        setTasks(data.result || []);
        setPagination(data.pagination || defaultPagination);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "Failed to retrieve tasks");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      });

    return () => controller.abort();
  }, [status, priority, category, search, page, limit, refreshKey]);

  return { tasks, pagination, loading, refreshing, error, refetch };
}

export default useTasks;
