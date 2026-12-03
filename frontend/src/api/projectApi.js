import axiosInstance from "./axiosInstance";

export const getProjects = async () => {
    const response = await axiosInstance.get("/projects");
    return response.data;
};

export const getProjectById = async (projectId) => {
    const response = await axiosInstance.get(`/projects/${projectId}`);
    return response.data;
};

export const getArchivedProjects = async () => {
    const response = await axiosInstance.get("/projects/archived");
    return response.data;
};

export const createProject = async (projectData) => {
    const response = await axiosInstance.post("/projects", projectData);
    return response.data;
};

export const updateProject = async (projectId, projectData) => {
    const response = await axiosInstance.post(
        `/projects/${projectId}`,
        projectData
    );
    return response.data;
};

export const archiveProject = async (projectId) => {
    const response = await axiosInstance.post(
        `/projects/${projectId}/archive`
    );
    return response.data;
};

export const restoreProject = async (projectId) => {
    const response = await axiosInstance.post(
        `/projects/${projectId}/restore`
    );
    return response.data;
};


export const addProjectMember = async (projectId, email) => {
    const response = await axiosInstance.post(
        `/projects/${projectId}/members`,
        { email }
    );
    return response.data;
};

export const removeProjectMember = async (projectId, userId) => {
    const response = await axiosInstance.delete(
        `/projects/${projectId}/members/${userId}`
    );
    return response.data;
};

