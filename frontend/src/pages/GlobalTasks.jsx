import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import {
    Filter,
    ChevronLeft,
    ChevronRight,
    RotateCcw
} from "lucide-react";

import { getGlobalTasks } from "../api/globalTaskApi";
import { getProjects } from "../api/projectApi";

const statusLabels = {
    BACKLOG: "Backlog",
    IN_PROGRESS: "In Progress",
    IN_REVIEW: "In Review",
    BLOCKED: "Blocked",
    DONE: "Done"
};

const priorityStyles = {
    LOW: "bg-gray-100 text-gray-600",
    MEDIUM: "bg-blue-50 text-blue-700",
    HIGH: "bg-orange-50 text-orange-700",
    URGENT: "bg-red-50 text-red-700"
};

const formatDate = (date) => {
    if (!date) return "No due date";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

export default function GlobalTasks() {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    // Search input and submitted search are separate
    const [searchInput, setSearchInput] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");

    // Filters
    const [project, setProject] = useState("");
    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");
    const [assignee, setAssignee] = useState("");
    const [overdue, setOverdue] = useState(false);
    const [sortBy, setSortBy] = useState("updatedAt");

    // Pagination
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 0,
        limit: 10
    });

    // Load projects
    useEffect(() => {
        const loadProjects = async () => {
            try {
                const response = await getProjects();
                setProjects(response.projects || []);
            } catch (error) {
                toast.error(
                    error.response?.data?.message || "Unable to load projects"
                );
            }
        };

        loadProjects();
    }, []);

    // Load tasks from backend
    const loadTasks = useCallback(async () => {
        setLoading(true);

        try {
            const response = await getGlobalTasks({
                search: appliedSearch,
                project,
                status,
                priority,
                assignee,
                overdue: overdue ? "true" : "",
                sortBy,
                page,
                limit: 10
            });

            setTasks(response.tasks || []);

            setPagination({
                total: response.total || 0,
                totalPages: response.totalPages || 0,
                limit: response.limit || 10
            });
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to load tasks"
            );
        } finally {
            setLoading(false);
        }
    }, [
        appliedSearch,
        project,
        status,
        priority,
        assignee,
        overdue,
        sortBy,
        page
    ]);

    // API request happens when submitted search or filters change
    useEffect(() => {
        loadTasks();
    }, [loadTasks]);

    // Search button / Enter
    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        setAppliedSearch(searchInput.trim());
    };

    // Update filters and return to first page
    const updateFilter = (setter, value) => {
        setter(value);
        setPage(1);
    };

    // Reset all filters
    const resetFilters = () => {
        setSearchInput("");
        setAppliedSearch("");
        setProject("");
        setStatus("");
        setPriority("");
        setAssignee("");
        setOverdue(false);
        setSortBy("updatedAt");
        setPage(1);
    };

    // Assignees available in currently loaded tasks
    const assigneeOptions = [
        ...new Map(
            tasks.flatMap(task =>
                (task.assignees || []).map(person => [
                    person._id,
                    person
                ])
            )
        ).values()
    ];

    return (
        <div className="mx-auto max-w-7xl">

            {/* Page heading */}
            <div className="mb-7">
                <p className="text-sm text-gray-500">Workspace</p>

                <h1 className="mt-2 text-2xl font-medium text-gray-900">
                    Global tasks
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    View and manage tasks across your projects.
                </p>
            </div>

            {/* Search and filters */}
            <div className="mb-5 rounded-lg border border-gray-200 bg-white p-4">

                {/* Search form */}
                <form
                    onSubmit={handleSearch}
                    className="mb-4 flex items-center gap-2"
                >
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search tasks by title..."
                        className="h-11 min-w-0 flex-1 rounded-md border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 focus:border-gray-400"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="h-11 rounded-md bg-gray-900 px-5 text-sm text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Search
                    </button>
                </form>

                {/* Filters */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

                    <select
                        value={project}
                        onChange={(e) =>
                            updateFilter(setProject, e.target.value)
                        }
                        className="rounded-md border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none"
                    >
                        <option value="">All projects</option>

                        {projects.map((item) => (
                            <option key={item._id} value={item._id}>
                                {item.projectKey} - {item.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={status}
                        onChange={(e) =>
                            updateFilter(setStatus, e.target.value)
                        }
                        className="rounded-md border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none"
                    >
                        <option value="">All statuses</option>

                        {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={priority}
                        onChange={(e) =>
                            updateFilter(setPriority, e.target.value)
                        }
                        className="rounded-md border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none"
                    >
                        <option value="">All priorities</option>

                        {["LOW", "MEDIUM", "HIGH", "URGENT"].map((value) => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>

                    <select
                        value={assignee}
                        onChange={(e) =>
                            updateFilter(setAssignee, e.target.value)
                        }
                        className="rounded-md border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none"
                    >
                        <option value="">All assignees</option>

                        {assigneeOptions.map((person) => (
                            <option key={person._id} value={person._id}>
                                {person.username || person.email}
                            </option>
                        ))}
                    </select>

                </div>

                {/* Additional controls */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                    <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                        <input
                            type="checkbox"
                            checked={overdue}
                            onChange={(e) =>
                                updateFilter(setOverdue, e.target.checked)
                            }
                            className="h-4 w-4 rounded border-gray-300"
                        />
                        Overdue tasks only
                    </label>

                    <div className="flex flex-wrap items-center gap-2">

                        <span className="text-sm text-gray-500">
                            Sort by
                        </span>

                        <select
                            value={sortBy}
                            onChange={(e) =>
                                updateFilter(setSortBy, e.target.value)
                            }
                            className="rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                        >
                            <option value="updatedAt">Last updated</option>
                            <option value="dueDate">Due date</option>
                            <option value="priority">Priority</option>
                        </select>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
                        >
                            <RotateCcw size={14} />
                            Reset
                        </button>

                    </div>
                </div>
            </div>

            {/* Results count */}
            <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                    {pagination.total} tasks found
                </p>
            </div>

            {/* Tasks table */}
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">

                {loading ? (
                    <div className="py-16 text-center text-sm text-gray-500">
                        Loading tasks...
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="py-16 text-center">
                        <Filter
                            className="mx-auto mb-3 text-gray-300"
                            size={25}
                        />

                        <p className="text-sm text-gray-700">
                            No tasks found
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">

                                <thead className="border-b border-gray-200 bg-gray-50">
                                    <tr className="text-xs text-gray-500">
                                        <th className="px-5 py-3 font-medium">
                                            Task
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Project
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Status
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Priority
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Assignees
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Due date
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {tasks.map((task) => (
                                        <tr
                                            key={task._id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <Link
                                                    to={`/projects/${task.project?._id}`}
                                                    className="text-sm font-medium text-gray-900 hover:underline"
                                                >
                                                    {task.title}
                                                </Link>

                                                <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                                                    {task.description || "No description"}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-sm text-gray-700">
                                                    {task.project?.projectKey || "—"}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-400">
                                                    {task.project?.name || ""}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-700">
                                                    {statusLabels[task.status] || task.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-md px-2 py-1 text-xs ${
                                                        priorityStyles[task.priority] ||
                                                        "bg-gray-100 text-gray-600"
                                                    }`}
                                                >
                                                    {task.priority}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {task.assignees?.length ? (
                                                        task.assignees.map((person) => (
                                                            <span
                                                                key={person._id}
                                                                className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                                            >
                                                                {person.username || person.email}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-gray-400">
                                                            Unassigned
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {formatDate(task.dueDate)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-4">

                            <p className="text-xs text-gray-500">
                                Showing{" "}
                                {(page - 1) * pagination.limit + 1}
                                {" "}to{" "}
                                {Math.min(
                                    page * pagination.limit,
                                    pagination.total
                                )}
                                {" "}of {pagination.total}
                            </p>

                            <div className="flex items-center gap-2">

                                <button
                                    disabled={page <= 1 || loading}
                                    onClick={() =>
                                        setPage((current) => current - 1)
                                    }
                                    className="rounded-md border border-gray-200 p-2 text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={16} />
                                </button>

                                <span className="text-sm text-gray-600">
                                    Page {page} of{" "}
                                    {Math.max(1, pagination.totalPages)}
                                </span>

                                <button
                                    disabled={
                                        page >= pagination.totalPages || loading
                                    }
                                    onClick={() =>
                                        setPage((current) => current + 1)
                                    }
                                    className="rounded-md border border-gray-200 p-2 text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronRight size={16} />
                                </button>

                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
