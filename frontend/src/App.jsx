
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

import ProjectDetails from "./pages/ProjectDetails";
import ArchivedProjects from "./pages/ArchivedProjects";
import ManagerRequests from "./pages/ManagerRequests";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import MyTasks from "./pages/MyTasks";

function AppRoutes() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
                Loading workspace...
            </div>
        );
    }

    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to={user ? "/dashboard" : "/login"} replace />}
            />

            <Route
                path="/login"
                element={user ? <Navigate to="/dashboard" replace /> : <Login />}
            />

            <Route
                path="/register"
                element={user ? <Navigate to="/dashboard" replace /> : <Register />}
            />

            <Route
                path="/archived"
                element={
                    user?.role === "MANAGER" ? (
                        <ArchivedProjects />
                    ) : (
                        <Navigate to="/dashboard" replace />
                    )
                }
            />

            <Route
                path="/manager/requests"
                element={
                    user?.role === "MANAGER" ? (
                        <ManagerRequests />
                    ) : (
                        <Navigate to="/dashboard" replace />
                    )
                }
            />

            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/projects" element={<Projects />} />
                    <Route path="/projects/:id" element={<ProjectDetails />} />
                    <Route path="/my-tasks" element={<MyTasks />} />
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Toaster position="top-right" />
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}
