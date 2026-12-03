
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { getMyTasks, updateTaskStatus } from "../api/taskApi";

const statusLabels = {
    BACKLOG: "Backlog",
    IN_PROGRESS: "In Progress",
    IN_REVIEW: "In Review",
    BLOCKED: "Blocked",
    DONE: "Done"
};

const priorityLabels = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
    URGENT: "Urgent"
};

const transitions = {
    BACKLOG: ["IN_PROGRESS"],
    IN_PROGRESS: ["IN_REVIEW", "BLOCKED"],
    IN_REVIEW: ["DONE", "BLOCKED"],
    BLOCKED: [],
    DONE: ["IN_PROGRESS"]
};

export default function MyTasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState("");

    const loadTasks = async () => {
        try {
            const response = await getMyTasks();
            setTasks(response.tasks || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to load your tasks"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTasks();
    }, []);

    const handleStatusChange = async (task, status) => {
        setUpdating(task._id);

        try {
            const response = await updateTaskStatus(task._id, status);

            if (response.task) {
                setTasks((prev) =>
                    prev.map((item) =>
                        item._id === task._id ? response.task : item
                    )
                );
            } else {
                await loadTasks();
            }

            toast.success("Task status updated");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Status update failed"
            );
        } finally {
            setUpdating("");
        }
    };

    if (loading) {
        return <p className="text-sm text-gray-500">Loading your tasks...</p>;
    }

    const overdueCount = tasks.filter(
        (task) =>
            task.dueDate &&
            new Date(task.dueDate) < new Date() &&
            task.status !== "DONE"
    ).length;

    return (
        <div className="mx-auto max-w-7xl">
            <div className="mb-6">
                <h1 className="text-2xl font-medium text-gray-900">
                    My Tasks
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    All tasks assigned to you across your projects.
                </p>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-gray-200 p-4">
                    <p className="text-sm text-gray-500">Total tasks</p>
                    <p className="mt-2 text-2xl text-gray-900">{tasks.length}</p>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                    <p className="text-sm text-gray-500">In progress</p>
                    <p className="mt-2 text-2xl text-gray-900">
                        {tasks.filter((task) => task.status === "IN_PROGRESS").length}
                    </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                    <p className="text-sm text-gray-500">Overdue</p>
                    <p className="mt-2 text-2xl text-red-600">{overdueCount}</p>
                </div>
            </div>

            {tasks.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 p-10 text-center">
                    <p className="text-sm text-gray-600">
                        No tasks assigned to you yet.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full min-w-[750px] text-left">
                        <thead className="border-b border-gray-200 bg-gray-50">
                            <tr className="text-xs text-gray-500">
                                <th className="px-4 py-3 font-medium">Task</th>
                                <th className="px-4 py-3 font-medium">Project</th>
                                <th className="px-4 py-3 font-medium">Priority</th>
                                <th className="px-4 py-3 font-medium">Due date</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {tasks.map((task) => {
                                const overdue =
                                    task.dueDate &&
                                    new Date(task.dueDate) < new Date() &&
                                    task.status !== "DONE";

                                const allowed =
                                    task.status === "BLOCKED"
                                        ? task.blockedFromStatus
                                            ? [task.blockedFromStatus]
                                            : []
                                        : transitions[task.status] || [];

                                return (
                                    <tr key={task._id}>
                                        <td className="px-4 py-4">
                                            <p className="text-sm text-gray-900">
                                                {task.title}
                                            </p>
                                            <p className="mt-1 text-xs text-gray-400">
                                                {task.description}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4 text-sm text-gray-600">
                                            {task.project?.name || "—"}
                                        </td>

                                        <td className="px-4 py-4 text-sm text-gray-600">
                                            {priorityLabels[task.priority] || task.priority}
                                        </td>

                                        <td className="px-4 py-4">
                                            <span className={`text-sm ${overdue ? "text-red-600" : "text-gray-600"}`}>
                                                {task.dueDate
                                                    ? new Date(task.dueDate).toLocaleDateString()
                                                    : "—"}
                                                {overdue ? " · Overdue" : ""}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4">
                                            <select
                                                value={task.status}
                                                disabled={updating === task._id}
                                                onChange={(e) =>
                                                    handleStatusChange(task, e.target.value)
                                                }
                                                className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700"
                                            >
                                                <option value={task.status}>
                                                    {statusLabels[task.status] || task.status}
                                                </option>

                                                {allowed.map((status) => (
                                                    <option key={status} value={status}>
                                                        {statusLabels[status]}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
