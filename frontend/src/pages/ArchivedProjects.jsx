
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { RotateCcw, Archive } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getArchivedProjects,
  restoreProject,
} from "../api/projectApi";

export default function ArchivedProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState("");

  const loadProjects = async () => {
    try {
      const response = await getArchivedProjects();
      setProjects(response.projects || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load archived projects"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleRestore = async (projectId) => {
    setRestoringId(projectId);

    try {
      await restoreProject(projectId);
      setProjects((current) =>
        current.filter((project) => project._id !== projectId)
      );
      toast.success("Project restored successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to restore project"
      );
    } finally {
      setRestoringId("");
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-500">Loading archived projects...</p>;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7">
        <h1 className="text-2xl font-medium text-gray-900">
          Archived Projects
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View and restore projects that have been archived.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-lg border border-gray-200 py-16 text-center">
          <Archive className="mx-auto mb-3 text-gray-400" size={28} />
          <p className="text-sm font-medium text-gray-700">
            No archived projects
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Archived projects will appear here.
          </p>
          <Link
            to="/projects"
            className="mt-4 inline-block text-sm text-blue-600 hover:underline"
          >
            Back to projects
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <div className="divide-y divide-gray-200">
            {projects.map((project) => (
              <div
                key={project._id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <h2 className="text-sm font-medium text-gray-900">
                    {project.name || project.title}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {project.description || "No description"}
                  </p>
                  <p className="mt-2 text-xs text-gray-400">
                    Archived project
                  </p>
                </div>

                <button
                  onClick={() => handleRestore(project._id)}
                  disabled={restoringId === project._id}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  <RotateCcw size={15} />
                  {restoringId === project._id ? "Restoring..." : "Restore"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
