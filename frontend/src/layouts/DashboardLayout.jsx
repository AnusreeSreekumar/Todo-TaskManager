
import React from 'react'
import Sidebar from '../components/Sidebar'
import { Outlet } from 'react-router-dom'
import './DashboardLayout.css'

function DashboardLayout() {
  return (
    <div className="dashboard-layout flex min-h-screen bg-zinc-50 text-zinc-900">
      <Sidebar />

      <main className="dashboard-content flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default DashboardLayout
