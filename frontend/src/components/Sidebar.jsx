import { NavLink, useNavigate } from 'react-router-dom'
import {
  CheckSquare,
  LayoutDashboard,
  ListTodo,
  CheckCircle2,
  Clock,
  LogOut,
} from 'lucide-react'
import { useToast } from '@/hooks/useToast'
import { API_URL } from '@/api/config'

function Sidebar() {

  const navigate = useNavigate()
  const toast = useToast()

  const handleLogout = async () => {
    try {
      const response = await fetch(
        `${API_URL}/user/logout`,
        {
          method: 'POST',
          credentials: 'include'
        }
      )

      if (response.ok) {
        toast.success('Logged out')
        navigate('/', { replace: true })
      } else {
        toast.error('Logout failed')
      }

    } catch (error) {
      toast.error(error.message || 'Logout error')
    }
  }

  return (
    <aside className="sidebar sticky top-0 h-screen w-64 shrink-0 flex flex-col bg-zinc-950 text-zinc-100 border-r border-zinc-800 px-4 py-6">

      <div className="flex items-center gap-2.5 px-3 mb-8">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
          <CheckSquare className="h-4 w-4" />
        </div>
        <h2 className="text-lg font-semibold tracking-tight text-white">Task Manager</h2>
      </div>

      <nav className="flex flex-col gap-1.5">

        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
            }`
          }
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          Dashboard
        </NavLink>

        <NavLink
          to="/alltasks"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
            }`
          }
        >
          <ListTodo className="h-4 w-4 shrink-0" />
          All Tasks
        </NavLink>

        <NavLink
          to="/completedtasks"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
            }`
          }
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Completed Tasks
        </NavLink>

        <NavLink
          to="/pendingtasks"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
            }`
          }
        >
          <Clock className="h-4 w-4 shrink-0" />
          Pending Tasks
        </NavLink>

      </nav>

      <button
        className="mt-auto flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
        onClick={handleLogout}
      >
        <LogOut className="h-4 w-4 shrink-0" />
        Logout
      </button>

    </aside>
  )
}

export default Sidebar
