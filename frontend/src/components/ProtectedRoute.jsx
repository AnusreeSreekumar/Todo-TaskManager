import { useState, useEffect } from "react";
import { Navigate } from 'react-router-dom'
import { API_URL } from "@/api/config";

function ProtectedRoute({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`${API_URL}/user/me`, {
          method: "GET",
          credentials: "include",
        });
        setIsAuthenticated(response.ok);
      } catch {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  },[]);

 if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="flex items-center gap-3 text-sm font-medium text-zinc-500">
          <span className="h-4 w-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          Checking authentication...
        </div>
      </div>
    )
  }

  return isAuthenticated
    ? children
    : <Navigate to="/" replace />
}

export default ProtectedRoute;
