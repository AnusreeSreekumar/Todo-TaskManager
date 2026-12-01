import { useState } from "react";
import { ClipboardList, Pencil, Trash2 } from "lucide-react";
import CreateTaskModal from "@/components/CreateTaskModal";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";
import { useToast } from "@/hooks/useToast";
import { deleteTask, updateTask } from "@/api/tasksApi";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

const statusStyles = {
  Todo: "bg-zinc-100 text-zinc-700 border-zinc-200",
  "In-Progress": "bg-blue-50 text-blue-700 border-blue-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
};

const priorityStyles = {
  Critical: "bg-red-50 text-red-700 border-red-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-zinc-100 text-zinc-600 border-zinc-200",
};

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
}

function TaskTable({ tasks, onTaskUpdated }) {
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const toast = useToast();

  async function handleStatusChange(taskId, newStatus) {
    setUpdatingId(taskId);

    try {
      await updateTask(taskId, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      onTaskUpdated?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function confirmDelete() {
    if (!deletingTask) return;

    const taskId = deletingTask._id;
    setDeletingId(taskId);

    try {
      await deleteTask(taskId);
      toast.success("Task deleted");
      setDeletingTask(null);
      onTaskUpdated?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-zinc-50/80">
          <TableRow className="hover:bg-transparent border-zinc-200">
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Task Name
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Description
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Status
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Priority
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Due Date
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Completed At
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Category
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 text-right">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={8} className="py-12 text-center">
                <div className="flex flex-col items-center justify-center text-zinc-500">
                  <ClipboardList className="h-8 w-8 text-zinc-300 mb-2" />
                  <p className="text-sm font-medium text-zinc-700">No tasks found</p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Tasks matching this view will appear here.
                  </p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            tasks.map((task) => (
              <TableRow key={task._id} className="border-zinc-100 hover:bg-zinc-50/70">
                <TableCell className="px-4 py-3.5 font-medium text-zinc-900">
                  {task.taskName}
                </TableCell>
                <TableCell className="px-4 py-3.5 text-zinc-500 max-w-xs truncate">
                  {task.taskDescription || "-"}
                </TableCell>
                <TableCell className="px-4 py-3.5">
                  <select
                    value={task.status}
                    disabled={updatingId === task._id}
                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium border cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 ${
                      statusStyles[task.status] || "bg-zinc-100 text-zinc-700 border-zinc-200"
                    }`}
                  >
                    <option value="Todo">Todo</option>
                    <option value="In-Progress">In-Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </TableCell>
                <TableCell className="px-4 py-3.5">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      priorityStyles[task.priority] || "bg-zinc-100 text-zinc-600 border-zinc-200"
                    }`}
                  >
                    {task.priority}
                  </span>
                </TableCell>
                <TableCell className="px-4 py-3.5 text-zinc-600 tabular-nums">
                  {formatDate(task.dueDate)}
                </TableCell>
                <TableCell className="px-4 py-3.5 text-zinc-500 tabular-nums">
                  {formatDate(task.completedAt)}
                </TableCell>
                <TableCell className="px-4 py-3.5">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-zinc-100 text-zinc-700">
                    {task.category}
                  </span>
                </TableCell>
                <TableCell className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingTask(task)}
                      disabled={deletingId === task._id}
                      title="Edit task"
                      className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50 cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTask(task)}
                      disabled={deletingId === task._id}
                      title="Delete task"
                      className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      </div>

      {editingTask && (
        <CreateTaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSuccess={onTaskUpdated}
        />
      )}

      {deletingTask && (
        <ConfirmDeleteModal
          taskName={deletingTask.taskName}
          deleting={deletingId === deletingTask._id}
          onCancel={() => setDeletingTask(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}

export default TaskTable;
