
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Check, X, Users } from "lucide-react";
import {
  getManagerRequests,
  approveManagerRequest,
  rejectManagerRequest,
} from "../api/managerApi";

export default function ManagerRequests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");

  const loadRequests = async () => {
    try {
      const response = await getManagerRequests();
      setRequests(response.requests || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load manager requests"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleAction = async (userId, action) => {
    setProcessingId(userId);

    try {
      if (action === "approve") {
        await approveManagerRequest(userId);
        toast.success("Manager request approved");
      } else {
        await rejectManagerRequest(userId);
        toast.success("Manager request rejected");
      }

      setRequests((current) =>
        current.filter((request) => request._id !== userId)
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to process request"
      );
    } finally {
      setProcessingId("");
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-500">Loading requests...</p>;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-medium text-gray-900">
            Manager Requests
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review and manage requests for Manager access.
          </p>
        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-lg border border-gray-200 py-16 text-center">
          <Users className="mx-auto mb-3 text-gray-400" size={28} />
          <p className="text-sm font-medium text-gray-700">
            No pending requests
          </p>
          <p className="mt-1 text-sm text-gray-500">
            New Manager requests will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <div className="divide-y divide-gray-200">
            {requests.map((request) => (
              <div
                key={request._id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {request.username}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {request.email}
                  </p>
                  <p className="mt-2 text-xs text-gray-400">
                    Requested{" "}
                    {request.createdAt
                      ? new Date(request.createdAt).toLocaleDateString()
                      : ""}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleAction(request._id, "approve")}
                    disabled={processingId === request._id}
                    className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-3 py-2 text-sm text-white hover:bg-gray-800 disabled:opacity-50"
                  >
                    <Check size={15} />
                    Approve
                  </button>

                  <button
                    onClick={() => handleAction(request._id, "reject")}
                    disabled={processingId === request._id}
                    className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <X size={15} />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
