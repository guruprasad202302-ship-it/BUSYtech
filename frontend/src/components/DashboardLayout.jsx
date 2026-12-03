
import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "./Sidebar";

export default function DashboardLayout() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <header className="flex h-[65px] items-center justify-between border-b border-gray-200 px-6">
          <p className="text-sm text-gray-500">Workspace</p>
          <p className="text-sm text-gray-600">{user?.email}</p>
        </header>

        <main className="p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
