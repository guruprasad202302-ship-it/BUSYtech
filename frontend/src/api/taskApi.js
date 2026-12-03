
import axiosInstance from "./axiosInstance";

export const getProjectTasks = async (projectId) => {
    const response = await axiosInstance.get(
        `/projects/${projectId}/tasks`
    );
    return response.data;
};

export const createTask = async (projectId, taskData) => {
    const response = await axiosInstance.post(
        `/projects/${projectId}/tasks`,
        taskData
    );
    return response.data;
};

export const getTaskById = async (taskId) => {
    const response = await axiosInstance.get(`/tasks/${taskId}`);
    return response.data;
};

export const updateTask = async (taskId, taskData) => {
    const response = await axiosInstance.post(
        `/tasks/${taskId}`,
        taskData
    );
    return response.data;
};

export const deleteTask = async (taskId) => {
    const response = await axiosInstance.delete(`/tasks/${taskId}`);
    return response.data;
};

export const updateTaskStatus = async (taskId, status) => {
    const response = await axiosInstance.post(
        `/tasks/${taskId}/status`,
        { status }
    );
    return response.data;
};

export const updateTaskAssignees = async (taskId, assignees) => {
    const response = await axiosInstance.put(
        `/tasks/${taskId}/assignees`,
        { assignees }
    );
    return response.data;
};

export const getMyTasks = async () => {
    const response = await axiosInstance.get("/tasks/my-tasks");
    return response.data;
};
export const getTaskActivities = async (taskId) => {
    const response = await axiosInstance.get(
        `/tasks/${taskId}/activities`
    );

    return response.data;
};