import axiosInstance from "./axiosInstance";

export const getDashboardAnalytics = async () => {
  const response = await axiosInstance.get(
    "/tasks/dashboard-analytics"
  );

  return response.data;
};
