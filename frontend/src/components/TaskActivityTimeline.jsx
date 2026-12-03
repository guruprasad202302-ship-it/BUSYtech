
import { useEffect, useState } from "react";
import { getTaskActivities } from "../api/taskApi";
import { X, History, LoaderCircle, Clock } from "lucide-react";

const formatValue = (value) => {
    if (value === null || value === undefined) return "None";

    if (Array.isArray(value)) {
        return value.length ? value.join(", ") : "None";
    }

    if (typeof value === "object") {
        return JSON.stringify(value);
    }

    return String(value);
};

const formatField = (field) => {
    return field
        .replace(/([A-Z])/g, " $1")
        .replace(/_/g, " ")
        .replace(/^./, char => char.toUpperCase());
};

const getActionLabel = (action) => {
    const labels = {
        TASK_CREATED: "Created this task",
        TASK_UPDATED: "Updated task details",
        STATUS_CHANGED: "Changed task status",
        ASSIGNEES_CHANGED: "Changed task assignees",
        COMMENT_ADDED: "Added a comment"
    };

    return labels[action] || action.replace(/_/g, " ");
};

export default function TaskActivityTimeline({ taskId, onClose }) {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const fetchActivities = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getTaskActivities(taskId);

                if (active) {
                    setActivities(response.activities || []);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load activity history."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchActivities();

        return () => {
            active = false;
        };
    }, [taskId]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">

                <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-gray-100 p-2">
                            <History size={19} className="text-gray-700" />
                        </div>

                        <div>
                            <h2 className="text-base font-medium text-gray-900">
                                Activity history
                            </h2>
                            <p className="text-xs text-gray-500">
                                Track changes made to this task
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="overflow-y-auto p-5">
                    {loading ? (
                        <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
                            <LoaderCircle size={18} className="animate-spin" />
                            Loading activity...
                        </div>
                    ) : error ? (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                            {error}
                        </div>
                    ) : activities.length === 0 ? (
                        <div className="py-12 text-center">
                            <History className="mx-auto mb-3 text-gray-400" size={30} />
                            <p className="text-sm text-gray-600">
                                No activity recorded yet.
                            </p>
                        </div>
                    ) : (
                        <div className="relative space-y-6">
                            {activities.map((activity, index) => (
                                <div key={activity._id} className="relative flex gap-3">
                                    <div className="flex flex-col items-center">
                                        <div className="z-10 flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-gray-50">
                                            <History size={15} className="text-gray-600" />
                                        </div>

                                        {index !== activities.length - 1 && (
                                            <div className="absolute left-4 top-8 h-full w-px bg-gray-200" />
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1 pb-2">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="text-sm font-medium text-gray-900">
                                                {getActionLabel(activity.action)}
                                            </p>

                                            <span className="flex items-center gap-1 text-xs text-gray-400">
                                                <Clock size={12} />
                                                {new Date(activity.createdAt).toLocaleString()}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-xs text-gray-500">
                                            By {activity.actor?.username || "Unknown user"}
                                        </p>

                                        {activity.changes?.map((change, index) => {
                                            const isAssigneeChange = [
                                                "assignees_added",
                                                "assignees_removed"
                                            ].includes(change.field);

                                            return (
                                                <div key={index} className="mt-2">
                                                    <p className="text-xs text-gray-500">
                                                        {formatField(change.field)}
                                                    </p>

                                                    {isAssigneeChange ? (
                                                        <p className="mt-1 text-sm text-gray-700">
                                                            {Array.isArray(change.newValue)
                                                                ? change.newValue.join(", ")
                                                                : change.newValue || "—"}
                                                        </p>
                                                    ) : (
                                                        <p className="mt-1 text-sm text-gray-700">
                                                            {formatValue(change.oldValue)} → {formatValue(change.newValue)}
                                                        </p>
                                                    )}
                                                </div>
                                            );
                                        })}

                                        {activity.comment && (
                                            <p className="mt-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                                                {activity.comment}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500">
                    Activity history is read-only.
                </div>
            </div>
        </div>
    );
}
