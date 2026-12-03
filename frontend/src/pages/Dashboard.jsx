import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { getProjects } from "../api/projectApi";
import { getDashboardAnalytics } from "../api/dashboardApi";
import { useAuth } from "../context/AuthContext";

const statusLabels = {
  BACKLOG: "Backlog",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  BLOCKED: "Blocked",
  DONE: "Done",
};

function SummaryCard({ label, value, loading }) {
  return (
    <div className="rounded-lg border border-gray-200 p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-3 text-2xl font-medium text-gray-900">
        {loading ? "—" : value}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [projectLoading, setProjectLoading] = useState(true);

  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const response = await getProjects();
        setProjects(response.projects || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load projects"
        );
      } finally {
        setProjectLoading(false);
      }
    };

    const loadAnalytics = async () => {
      try {
        const response = await getDashboardAnalytics();
        setAnalytics(response);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Unable to load dashboard analytics"
        );
      } finally {
        setAnalyticsLoading(false);
      }
    };

    loadProjects();
    loadAnalytics();
  }, []);

  const summary = analytics?.summary || {};
  const statusBreakdown = analytics?.statusBreakdown || {};

  const totalTasks = Object.values(statusBreakdown).reduce(
    (total, count) => total + count,
    0
  );

  return (
    <div className="mx-auto max-w-6xl">

      <div className="mb-8">
        <p className="text-sm text-gray-500">Overview</p>
        <h1 className="mt-2 text-2xl font-medium text-gray-900">
          Good to have you here, {user?.username}.
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Here's what's happening in your workspace.
        </p>
      </div>


      {user?.managerRequestStatus === "PENDING" && (
        <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm font-medium text-gray-800">
            Manager access request pending
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Your request is awaiting approval. You can continue using
            your Member workspace.
          </p>
        </div>
      )}

      {user?.managerRequestStatus === "REJECTED" &&
        user?.showManagerRejectionNotice && (
          <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-medium text-gray-800">
              Manager request not approved
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Your account continues to have Member access.
            </p>
          </div>
        )}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Active projects</p>
          <p className="mt-3 text-2xl font-medium text-gray-900">
            {projectLoading ? "—" : projects.length}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Account type</p>
          <p className="mt-3 text-2xl font-medium text-gray-900">
            {user?.role === "MANAGER" ? "Manager" : "Member"}
          </p>
        </div>
      </div>

      <div className="mb-10">
        <div className="mb-4">
          <h2 className="text-base font-medium text-gray-900">
            Task overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Current task summary and activity from the last 7 days.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Open tasks"
            value={summary.openTasks ?? 0}
            loading={analyticsLoading}
          />

          <SummaryCard
            label="Overdue tasks"
            value={summary.overdueTasks ?? 0}
            loading={analyticsLoading}
          />

          <SummaryCard
            label="Due in next 7 days"
            value={summary.dueThisWeek ?? 0}
            loading={analyticsLoading}
          />

          <SummaryCard
            label="Completed in last 7 days"
            value={summary.completedThisWeek ?? 0}
            loading={analyticsLoading}
          />
        </div>
      </div>

      <div className="mb-10">
        <div className="rounded-lg border border-gray-200 p-5">
          <div className="mb-6">
            <h2 className="text-base font-medium text-gray-900">
              Tasks by status
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Distribution of tasks across all statuses.
            </p>
          </div>

          {analyticsLoading ? (
            <p className="py-6 text-sm text-gray-500">
              Loading status data...
            </p>
          ) : totalTasks === 0 ? (
            <p className="py-6 text-sm text-gray-500">
              No task data available yet.
            </p>
          ) : (
            <div className="space-y-5">
              {Object.entries(statusLabels).map(([status, label]) => {
                const count = statusBreakdown[status] || 0;
                const percentage = (count / totalTasks) * 100;

                return (
                  <div key={status}>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {label}
                      </span>
                      <span className="text-sm text-gray-500">
                        {count}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-gray-700"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium text-gray-900">
            Recent projects
          </h2>
          <Link
            to="/projects"
            className="text-sm text-gray-500 hover:text-gray-900"
          >
            View all
          </Link>
        </div>

        {projectLoading ? (
          <p className="py-8 text-sm text-gray-500">
            Loading projects...
          </p>
        ) : projects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
            <p className="text-sm text-gray-700">No projects yet</p>
            <p className="mt-1 text-sm text-gray-500">
              Projects you belong to will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {projects.slice(0, 4).map((project) => (
              <Link
                key={project._id}
                to={`/projects/${project._id}`}
                className="rounded-lg border border-gray-200 p-5 transition hover:bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {project.projectKey}
                  </span>
                  <span className="text-xs text-gray-400">
                    {project.members?.length || 0} members
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-medium text-gray-900">
                  {project.name}
                </h3>

                <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                  {project.description || "No description provided"}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
