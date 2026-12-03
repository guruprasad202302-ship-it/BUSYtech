import axiosInstance from "./axiosInstance";

export const getGlobalTasks = async (params) => {
    const response = await axiosInstance.get("/tasks/global", { params });
    return response.data;
};
