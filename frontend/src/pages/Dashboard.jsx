import { useEffect, useState } from "react";
import { ListTodo, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { getTaskStats } from "@/api/tasksApi";

function Dashboard() {
  const [stats, setStats] = useState({
    total: "--",
    inProgress: "--",
    completed: "--",
    highPriority: "--",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getTaskStats(controller.signal)
      .then((data) => {
        if (data.stats) {
          setStats(data.stats);
        }
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "Failed to load task stats");
      });

    return () => controller.abort();
  }, []);

  const summaryCards = [
    {
      label: "Total Tasks",
      value: stats.total,
      icon: ListTodo,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      icon: Clock,
      tone: "bg-amber-50 text-amber-600",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "High Priority",
      value: stats.highPriority,
      icon: AlertCircle,
      tone: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Dashboard
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Overview of your tasks and recent activity.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="bg-white rounded-xl border border-zinc-200 p-5 shadow-sm flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                {label}
              </p>
              <p className="text-2xl font-semibold text-zinc-900 mt-1.5 tabular-nums">
                {value}
              </p>
            </div>
            <div
              className={`h-10 w-10 rounded-lg flex items-center justify-center ${tone}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
