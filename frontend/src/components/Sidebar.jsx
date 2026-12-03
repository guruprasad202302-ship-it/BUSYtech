import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LogoutButton from "./LogoutButton";

const baseLinks = [
  { label: "Overview", path: "/dashboard", icon: "⌂" },
  { label: "Projects", path: "/projects", icon: "▤" },
  { label: "Global tasks", path: "/tasks", icon: "▦" },
  { label: "My tasks", path: "/my-tasks", icon: "☷" },
];

export default function Sidebar() {
  const { user } = useAuth();
  const isManager = user?.role === "MANAGER";

  const links = [
    ...baseLinks,
    ...(isManager
      ? [
          { label: "Archived projects", path: "/archived", icon: "▣" },
          { label: "Manager requests", path: "/manager/requests", icon: "♙" },
        ]
      : []),
  ];

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="border-b border-gray-200 px-6 py-5">
        <span className="text-lg font-medium tracking-tight text-gray-900">
          workboard
        </span>
      </div>

      <div className="flex-1 px-3 py-6">
        <p className="mb-3 px-3 text-xs text-gray-400">WORKSPACE</p>

        <nav className="space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={["/dashboard", "/tasks", "/my-tasks"].includes(link.path)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm ${
                  isActive
                    ? "bg-gray-100 text-gray-900"
                    : "text-gray-600 hover:bg-gray-50"
                }`
              }
            >
              <span className="w-5 text-center text-base">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-gray-200 p-4">
        <p className="truncate text-sm text-gray-800">{user?.username}</p>
        <p className="mb-3 mt-1 text-xs text-gray-400">
          {isManager ? "Manager" : "Member"}
        </p>
        <LogoutButton />
      </div>
    </aside>
  );
}
