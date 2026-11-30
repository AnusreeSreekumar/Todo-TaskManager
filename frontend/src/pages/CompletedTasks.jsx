import React from 'react'
import TaskTable from '@/components/TaskTable'
import useTasks from '@/hooks/useTasks'

function CompletedTasks() {
  const { tasks, loading, error } = useTasks("Completed")

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-zinc-500">
        <span className="h-4 w-4 mr-2.5 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        Loading tasks...
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </div>
    )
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

      <TaskTable tasks={tasks} />
    </div>
  )
}

export default CompletedTasks