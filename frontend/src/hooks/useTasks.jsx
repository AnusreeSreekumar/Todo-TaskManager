
import { useEffect, useState } from "react";

function useTasks(status) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true);
        setError("");

        const query = status
          ? `?status=${encodeURIComponent(status)}`
          : "";

        const response = await fetch(
          `http://localhost:3000/tasks/alltasks${query}`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to retrieve tasks");
        }

        setTasks(data.result);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchTasks();
  }, [status]);

  return { tasks, loading, error };
}

export default useTasks;
