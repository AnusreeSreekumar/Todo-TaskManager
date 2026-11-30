import React from "react";
import { ClipboardList } from "lucide-react";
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

function TaskTable({ tasks }) {
  return (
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
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={7} className="py-12 text-center">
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
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      statusStyles[task.status] || "bg-zinc-100 text-zinc-700 border-zinc-200"
                    }`}
                  >
                    {task.status}
                  </span>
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
                  {task.dueDate || "-"}
                </TableCell>
                <TableCell className="px-4 py-3.5 text-zinc-500 tabular-nums">
                  {task.completedAt || "-"}
                </TableCell>
                <TableCell className="px-4 py-3.5">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-zinc-100 text-zinc-700">
                    {task.category}
                  </span>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export default TaskTable;
