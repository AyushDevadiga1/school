import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { getCurrentUser } from "./lib/auth";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import OrbChat from "./components/OrbChat";

function RequireAuth({ children }) {
  return getCurrentUser() ? children : <Navigate to="/login" replace />;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="animate-slide-in min-h-screen">
      <Routes location={location}>
        <Route path="/login" element={<Login />} />
        <Route
          path="/home"
          element={
            <RequireAuth>
              <Home />
            </RequireAuth>
          }
        />
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <>
      <AnimatedRoutes />
      <OrbChat />
    </>
  );
}
