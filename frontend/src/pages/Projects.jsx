
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { createProject, getProjects } from "../api/projectApi";
import { useAuth } from "../context/AuthContext";

export default function Projects() {
  const { user } = useAuth();
  const isManager = user?.role === "MANAGER";

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    projectKey: "",
    name: "",
    description: "",
  });

  const loadProjects = async () => {
    try {
      const response = await getProjects();
      setProjects(response.projects || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load projects"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await createProject({
        ...form,
        projectKey: form.projectKey.trim().toUpperCase(),
        name: form.name.trim(),
        description: form.description.trim(),
      });

      toast.success(response.message || "Project created");
      setForm({ projectKey: "", name: "", description: "" });
      setShowForm(false);
      await loadProjects();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to create project"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-gray-900">Projects</h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage and view your project workspaces.
          </p>
        </div>

        {isManager && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-md bg-gray-900 px-4 py-2.5 text-sm text-white hover:bg-gray-700"
          >
            {showForm ? "Cancel" : "Create project"}
          </button>
        )}
      </div>

      {showForm && isManager && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 max-w-xl space-y-4 rounded-lg border border-gray-200 p-5"
        >
          <h2 className="text-base font-medium text-gray-900">
            New project
          </h2>

          <div>
            <label className="mb-1.5 block text-sm text-gray-600">
              Project key
            </label>
            <input
              value={form.projectKey}
              onChange={(e) =>
                setForm({ ...form, projectKey: e.target.value })
              }
              placeholder="e.g. WEB-01"
              maxLength={10}
              required
              className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
            />
            <p className="mt-1 text-xs text-gray-400">
              2–10 letters, numbers or hyphens.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-gray-600">
              Project name
            </label>
            <input
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="Enter project name"
              required
              className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-gray-600">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="What is this project about?"
              rows={3}
              className="w-full resize-y rounded-md border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-gray-900 px-4 py-2.5 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create project"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="py-10 text-sm text-gray-500">Loading projects...</p>
      ) : projects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-10 text-center">
          <h2 className="text-sm font-medium text-gray-800">
            No projects found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            You haven't been added to any active projects yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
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

              <h2 className="mt-4 text-base font-medium text-gray-900">
                {project.name}
              </h2>

              <p className="mt-2 min-h-10 text-sm text-gray-500">
                {project.description || "No description provided"}
              </p>

              <div className="mt-5 border-t border-gray-100 pt-3 text-xs text-gray-400">
                Owner: {project.owner?.username || "Unknown"}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
