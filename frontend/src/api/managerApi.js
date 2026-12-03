import axiosInstance from "./axiosInstance";

export const getManagerRequests = async () => {
    const response = await axiosInstance.get("/manager/requests");

    return response.data;
};

export const approveManagerRequest = async (userId) => {
    const response = await axiosInstance.post(
        `/manager/requests/${userId}/approve`
    );

    return response.data;
};

export const rejectManagerRequest = async (userId) => {
    const response = await axiosInstance.post(
        `/manager/requests/${userId}/reject`
    );

    return response.data;
};