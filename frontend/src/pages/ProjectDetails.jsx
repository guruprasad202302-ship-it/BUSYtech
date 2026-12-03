import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import TaskActivityTimeline from "../components/TaskActivityTimeline";
import { History } from "lucide-react";


import { useAuth } from "../context/AuthContext";

import {
    getProjectById,
    addProjectMember,
    removeProjectMember,
    archiveProject
} from "../api/projectApi";



import {
    getProjectTasks,
    createTask,
    updateTaskStatus,
    updateTask,
    deleteTask,
    updateTaskAssignees
} from "../api/taskApi";

const transitions = {
    BACKLOG: ["IN_PROGRESS"],
    IN_PROGRESS: ["IN_REVIEW", "BLOCKED"],
    IN_REVIEW: ["DONE", "BLOCKED"],
    BLOCKED: [],
    DONE: ["IN_PROGRESS"]
};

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

const emptyForm = {
    title: "",
    description: "",
    priority: "MEDIUM",
    dueDate: ""
};

export default function ProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const isManager = user?.role === "MANAGER";

    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [updatingTask, setUpdatingTask] = useState("");

    const [memberEmail, setMemberEmail] = useState("");
    const [addingMember, setAddingMember] = useState(false);

    const [assigneeSelections, setAssigneeSelections] = useState({});
    const [savingAssignee, setSavingAssignee] = useState("");

    const [editingTask, setEditingTask] = useState(null);
    const [editForm, setEditForm] = useState(emptyForm);
    const [savingEdit, setSavingEdit] = useState(false);

    const [deletingTask, setDeletingTask] = useState("");
    const [archiving, setArchiving] = useState(false);
    const [activityTaskId, setActivityTaskId] = useState(null);
    const [form, setForm] = useState(emptyForm);



    const loadPage = async () => {
        try {
            const [projectResponse, taskResponse] = await Promise.all([
                getProjectById(id),
                getProjectTasks(id)
            ]);

            setProject(projectResponse.project);
            setTasks(taskResponse.tasks || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to load project details"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPage();
    }, [id]);

    const handleCreateTask = async (e) => {
        e.preventDefault();

        if (!form.title.trim()) {
            toast.error("Task title is required");
            return;
        }

        setSubmitting(true);

        try {
            const taskData = {
                title: form.title.trim(),
                description: form.description.trim(),
                priority: form.priority,
                dueDate: form.dueDate || null
            };

            await createTask(id, taskData);

            toast.success("Task created successfully");

            setForm(emptyForm);
            setShowForm(false);

            await loadPage();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to create task"
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleStatusChange = async (task, nextStatus) => {
        if (
            !nextStatus ||
            nextStatus === task.status ||
            updatingTask
        ) {
            return;
        }

        setUpdatingTask(task._id);

        try {
            const response = await updateTaskStatus(
                task._id,
                nextStatus
            );

            if (response?.success === false) {
                toast.error(response.message || "Status update failed");
                return;
            }

            toast.success(response?.message || "Task status updated");
            if (response?.task) {
                setTasks((prev) =>
                    prev.map((item) =>
                        item._id === task._id ? response.task : item
                    )
                );
            } else {
                await loadPage();
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to update task status"
            );
        } finally {
            setUpdatingTask("");
        }
    };

    const getAvailableStatuses = (task) => {
        if (task.status === "BLOCKED") {
            return task.blockedFromStatus
                ? [task.blockedFromStatus]
                : [];
        }

        return transitions[task.status] || [];
    };

    const handleAddMember = async (e) => {
        e.preventDefault();

        if (!memberEmail.trim()) {
            toast.error("Enter member email");
            return;
        }

        setAddingMember(true);

        try {
            await addProjectMember(id, memberEmail.trim().toLowerCase());

            toast.success("Project member added");
            setMemberEmail("");

            await loadPage();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to add project member"
            );
        } finally {
            setAddingMember(false);
        }
    };

    const handleRemoveMember = async (member) => {
        const confirmed = window.confirm(
            `Remove ${member.username} from this project? They will also be unassigned from its tasks.`
        );

        if (!confirmed) return;

        try {
            await removeProjectMember(id, member._id);

            toast.success("Project member removed");
            await loadPage();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to remove project member"
            );
        }
    };
    const handleAddAssignee = async (task) => {
        const userId = assigneeSelections[task._id];
        if (!userId) {
            toast.error("Select a member first");
            return;
        }
        const currentIds = (task.assignees || []).map(
            (member) => member._id
        );

        if (currentIds.includes(userId)) {
            toast.error("Member is already assigned");
            return;
        }
        const updatedIds = [...currentIds, userId];
        setSavingAssignee(task._id);
        try {
            await updateTaskAssignees(task._id, updatedIds);
            const addedMember = project.members.find(
                (member) => member._id === userId
            );
            setTasks((prev) =>
                prev.map((item) =>
                    item._id === task._id
                        ? {
                            ...item,
                            assignees: [
                                ...(item.assignees || []),
                                addedMember
                            ]
                        }
                        : item
                )
            );

            setAssigneeSelections((prev) => ({
                ...prev,
                [task._id]: ""
            }));

            toast.success("Member assigned successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to assign member"
            );
        } finally {
            setSavingAssignee("");
        }
    };


    const handleRemoveAssignee = async (task, userId) => {
        const updatedIds = (task.assignees || [])
            .filter((member) => member._id !== userId)
            .map((member) => member._id);

        setSavingAssignee(task._id);

        try {
            await updateTaskAssignees(task._id, updatedIds);

            setTasks((prev) =>
                prev.map((item) =>
                    item._id === task._id
                        ? {
                            ...item,
                            assignees: item.assignees.filter(
                                (member) => member._id !== userId
                            )
                        }
                        : item
                )
            );

            toast.success("Assignee removed");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to remove assignee"
            );
        } finally {
            setSavingAssignee("");
        }
    };


    const handleEditClick = (task) => {
        setEditingTask(task._id);

        setEditForm({
            title: task.title || "",
            description: task.description || "",
            priority: task.priority || "MEDIUM",
            dueDate: task.dueDate
                ? new Date(task.dueDate).toISOString().slice(0, 10)
                : ""
        });
    };


    const handleUpdateTask = async (e) => {
        e.preventDefault();

        if (!editForm.title.trim()) {
            toast.error("Task title is required");
            return;
        }

        setSavingEdit(true);

        try {
            const response = await updateTask(editingTask, {
                title: editForm.title.trim(),
                description: editForm.description.trim(),
                priority: editForm.priority,
                dueDate: editForm.dueDate || null
            });

            if (response?.task) {
                setTasks((prev) =>
                    prev.map((task) =>
                        task._id === editingTask
                            ? {
                                ...task,
                                ...response.task
                            }
                            : task
                    )
                );
            } else {
                await loadPage();
            }

            toast.success("Task updated successfully");
            setEditingTask(null);
            setEditForm(emptyForm);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to update task"
            );
        } finally {
            setSavingEdit(false);
        }
    };


    const handleDeleteTask = async (task) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${task.title}"?`
        );

        if (!confirmed) return;

        setDeletingTask(task._id);

        try {
            await deleteTask(task._id);

            setTasks((prev) =>
                prev.filter((item) => item._id !== task._id)
            );

            toast.success("Task deleted successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to delete task"
            );
        } finally {
            setDeletingTask("");
        }
    };

    const handleArchiveProject = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to archive this project? You can restore it later from Archived Projects."
        );

        if (!confirmed) return;

        setArchiving(true);

        try {
            await archiveProject(id);

            toast.success("Project archived successfully");
            navigate("/projects");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to archive project"
            );
        } finally {
            setArchiving(false);
        }
    };

    if (loading) {
        return (
            <div className="py-10 text-sm text-gray-500">
                Loading project...
            </div>
        );
    }

    if (!project) {
        return (
            <div className="py-10">
                <p className="text-sm text-gray-600">
                    Project not found or you do not have access.
                </p>

                <Link
                    to="/projects"
                    className="mt-4 inline-block text-sm text-gray-900 underline"
                >
                    Back to projects
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl">

            <Link
                to="/projects"
                className="text-sm text-gray-500 hover:text-gray-900"
            >
                ← Back to projects
            </Link>

            <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p className="text-xs text-gray-400">
                        {project.projectKey}
                    </p>

                    <h1 className="mt-1 text-2xl font-medium text-gray-900">
                        {project.name}
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm text-gray-500">
                        {project.description || "No description provided"}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    {isManager && (
                        <button
                            type="button"
                            onClick={handleArchiveProject}
                            disabled={archiving}
                            className="rounded-md border border-red-200 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                            {archiving ? "Archiving..." : "Archive Project"}
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => setShowForm(!showForm)}
                        className="rounded-md bg-gray-900 px-4 py-2.5 text-sm text-white hover:bg-gray-700"
                    >
                        {showForm ? "Cancel" : "Create task"}
                    </button>
                </div>
            </div>

            <div className="mt-6 rounded-lg border border-gray-200 p-4">
                <div className="flex flex-wrap gap-x-10 gap-y-3">
                    <div>
                        <p className="text-xs text-gray-400">Tasks</p>
                        <p className="mt-1 text-sm text-gray-800">
                            {tasks.length}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-gray-400">Members</p>
                        <p className="mt-1 text-sm text-gray-800">
                            {project.members?.length || 0}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-gray-400">Owner</p>
                        <p className="mt-1 text-sm text-gray-800">
                            {project.owner?.username || "Unknown"}
                        </p>
                    </div>
                </div>

                <div className="mt-4 border-t border-gray-100 pt-4">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-sm font-medium text-gray-800">
                            Project members
                        </h2>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {project.members?.map((member) => {
                            const isOwner =
                                project.owner?._id === member._id ||
                                project.owner?.toString() === member._id;

                            return (
                                <div
                                    key={member._id}
                                    className="flex items-center gap-2 rounded-md border border-gray-200 px-3 py-1.5"
                                >
                                    <span className="text-sm text-gray-700">
                                        {member.username}
                                    </span>

                                    {isManager && !isOwner && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleRemoveMember(member)
                                            }
                                            className="text-xs text-red-500 hover:text-red-700"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            );
                        })}

                        {project.members?.length === 0 && (
                            <p className="text-sm text-gray-400">
                                No project members.
                            </p>
                        )}
                    </div>

                    {isManager && (
                        <form
                            onSubmit={handleAddMember}
                            className="mt-4 flex max-w-lg flex-wrap gap-2"
                        >
                            <input
                                type="email"
                                value={memberEmail}
                                onChange={(e) =>
                                    setMemberEmail(e.target.value)
                                }
                                placeholder="Enter member email"
                                className="min-w-[220px] flex-1 rounded-md border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-500"
                            />

                            <button
                                type="submit"
                                disabled={addingMember}
                                className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                                {addingMember ? "Adding..." : "Add Member"}
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {showForm && (
                <form
                    onSubmit={handleCreateTask}
                    className="mt-6 max-w-xl space-y-4 rounded-lg border border-gray-200 p-5"
                >
                    <h2 className="text-base font-medium text-gray-900">
                        New task
                    </h2>

                    <div>
                        <label className="mb-1.5 block text-sm text-gray-600">
                            Task title
                        </label>

                        <input
                            value={form.title}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    title: e.target.value
                                })
                            }
                            placeholder="Enter task title"
                            maxLength={150}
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
                                setForm({
                                    ...form,
                                    description: e.target.value
                                })
                            }
                            placeholder="Describe the task"
                            rows={3}
                            className="w-full resize-y rounded-md border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-sm text-gray-600">
                                Priority
                            </label>

                            <select
                                value={form.priority}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        priority: e.target.value
                                    })
                                }
                                className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-sm"
                            >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="URGENT">Urgent</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm text-gray-600">
                                Due date
                            </label>

                            <input
                                type="date"
                                value={form.dueDate}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        dueDate: e.target.value
                                    })
                                }
                                className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-sm"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-md bg-gray-900 px-4 py-2.5 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
                    >
                        {submitting ? "Creating..." : "Create task"}
                    </button>
                </form>
            )}


            <div className="mt-8">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-medium text-gray-900">
                        Project tasks
                    </h2>

                    <span className="text-xs text-gray-400">
                        {tasks.length} total
                    </span>
                </div>

                {tasks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-300 p-10 text-center">
                        <p className="text-sm text-gray-600">
                            No tasks in this project yet.
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                            Create a task to get started.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                        <table className="w-full min-w-[1000px] text-left">
                            <thead className="border-b border-gray-200 bg-gray-50">
                                <tr className="text-xs text-gray-500">
                                    <th className="px-4 py-3 font-medium">
                                        Task
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Priority
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Assignees
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Due date
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {tasks.map((task) => {
                                    const availableStatuses =
                                        getAvailableStatuses(task);

                                    const assignedIds =
                                        (task.assignees || []).map(
                                            (member) => member._id
                                        );

                                    const availableMembers =
                                        (project.members || []).filter(
                                            (member) =>
                                                !assignedIds.includes(member._id)
                                        );

                                    return (
                                        <tr key={task._id}>

                                            <td className="px-4 py-4">
                                                <p className="text-sm text-gray-900">
                                                    {task.title}
                                                </p>

                                                {task.description && (
                                                    <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                                                        {task.description}
                                                    </p>
                                                )}
                                            </td>


                                            <td className="px-4 py-4 text-sm text-gray-600">
                                                {priorityLabels[task.priority] ||
                                                    task.priority}
                                            </td>


                                            <td className="min-w-[270px] px-4 py-4">
                                                <div className="flex flex-wrap gap-2">
                                                    {task.assignees?.length > 0 ? (
                                                        task.assignees.map((member) => (
                                                            <div
                                                                key={member._id}
                                                                className="flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-2 py-1"
                                                            >
                                                                <span className="text-xs text-gray-700">
                                                                    {member.username}
                                                                </span>

                                                                <button
                                                                    type="button"
                                                                    disabled={
                                                                        savingAssignee === task._id
                                                                    }
                                                                    onClick={() =>
                                                                        handleRemoveAssignee(
                                                                            task,
                                                                            member._id
                                                                        )
                                                                    }
                                                                    className="text-xs text-red-500 hover:text-red-700 disabled:opacity-50"
                                                                >
                                                                    Remove
                                                                </button>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-gray-400">
                                                            Unassigned
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="mt-3 flex items-center gap-2">
                                                    <select
                                                        value={
                                                            assigneeSelections[task._id] || ""
                                                        }
                                                        onChange={(e) =>
                                                            setAssigneeSelections((prev) => ({
                                                                ...prev,
                                                                [task._id]: e.target.value
                                                            }))
                                                        }
                                                        className="min-w-0 flex-1 rounded-md border border-gray-200 px-2 py-1.5 text-xs"
                                                    >
                                                        <option value="">
                                                            Select member
                                                        </option>

                                                        {availableMembers.map((member) => (
                                                            <option
                                                                key={member._id}
                                                                value={member._id}
                                                            >
                                                                {member.username}
                                                            </option>
                                                        ))}
                                                    </select>

                                                    <button
                                                        type="button"
                                                        disabled={
                                                            !assigneeSelections[task._id] ||
                                                            savingAssignee === task._id
                                                        }
                                                        onClick={() =>
                                                            handleAddAssignee(task)
                                                        }
                                                        className="whitespace-nowrap rounded-md border border-gray-300 px-2.5 py-1.5 text-xs text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        {savingAssignee === task._id
                                                            ? "Saving..."
                                                            : "Add Member"}
                                                    </button>
                                                </div>
                                            </td>


                                            <td className="px-4 py-4 text-sm text-gray-600">
                                                {task.dueDate
                                                    ? new Date(
                                                        task.dueDate
                                                    ).toLocaleDateString()
                                                    : "—"}
                                            </td>


                                            <td className="px-4 py-4">
                                                <select
                                                    value={task.status}
                                                    disabled={
                                                        updatingTask === task._id
                                                    }
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            task,
                                                            e.target.value
                                                        )
                                                    }
                                                    className="max-w-40 rounded-md border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-gray-500 disabled:bg-gray-50"
                                                >
                                                    <option value={task.status}>
                                                        {statusLabels[task.status] ||
                                                            task.status}
                                                    </option>

                                                    {availableStatuses.map((status) => (
                                                        <option
                                                            key={status}
                                                            value={status}
                                                        >
                                                            {statusLabels[status]}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => setActivityTaskId(task._id)}
                                                        className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900"
                                                    >
                                                        <History size={14} />
                                                        Activity
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleEditClick(task)
                                                        }
                                                        className="text-sm text-blue-600 hover:text-blue-800"
                                                    >
                                                        Edit
                                                    </button>

                                                    {isManager && (
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                deletingTask === task._id
                                                            }
                                                            onClick={() =>
                                                                handleDeleteTask(task)
                                                            }
                                                            className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
                                                        >
                                                            {deletingTask === task._id
                                                                ? "Deleting..."
                                                                : "Delete"}
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {editingTask && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
                    <form
                        onSubmit={handleUpdateTask}
                        className="w-full max-w-lg space-y-4 rounded-lg bg-white p-6 shadow-lg"
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-medium text-gray-900">
                                Edit task
                            </h2>

                            <button
                                type="button"
                                onClick={() => setEditingTask(null)}
                                className="text-sm text-gray-500 hover:text-gray-900"
                            >
                                Close
                            </button>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm text-gray-600">
                                Task title
                            </label>

                            <input
                                value={editForm.title}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        title: e.target.value
                                    })
                                }
                                required
                                maxLength={150}
                                className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-sm"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm text-gray-600">
                                Description
                            </label>

                            <textarea
                                rows={3}
                                value={editForm.description}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        description: e.target.value
                                    })
                                }
                                className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-sm"
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm text-gray-600">
                                    Priority
                                </label>

                                <select
                                    value={editForm.priority}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            priority: e.target.value
                                        })
                                    }
                                    className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-sm"
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="URGENT">Urgent</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm text-gray-600">
                                    Due date
                                </label>

                                <input
                                    type="date"
                                    value={editForm.dueDate}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            dueDate: e.target.value
                                        })
                                    }
                                    className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-sm"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setEditingTask(null)}
                                className="rounded-md border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={savingEdit}
                                className="rounded-md bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
                            >
                                {savingEdit ? "Saving..." : "Save changes"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {activityTaskId && (
                <TaskActivityTimeline
                    taskId={activityTaskId}
                    onClose={() => setActivityTaskId(null)}
                />
            )}
        </div>
    );
}