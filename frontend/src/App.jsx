import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import DashboardLayout from "./layouts/DashboardLayout"
import Landingpage from "./pages/Landingpage";
import SignUp from "./pages/SignUp";
import AllTasks from "./pages/AllTasks";
import CompletedTasks from "./pages/CompletedTasks";
import PendingTasks from "./pages/PendingTasks";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landingpage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/alltasks" element={<AllTasks />} />
          <Route path="/completedtasks" element={<CompletedTasks />} />
          <Route path="/pendingtasks" element={<PendingTasks />} />
        </Route>
      </Routes>
    </BrowserRouter>
    // <div>App</div>
  );
}

export default App;
