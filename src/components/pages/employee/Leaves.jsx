// frontend/src/components/pages/employee/Leaves.jsx
import React, { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import axios from "axios";
import api from "../../utils/api";

const Leaves = () => {
  const [leaveStats, setLeaveStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    remainingDays: 20,
  });

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    leaveType: "Annual Leave",
    startDate: "",
    endDate: "",
    reason: "",
    emergencyContact: "",
    contactNumber: "",
  });

  const [submitting, setSubmitting] = useState(false);

  // Get API base URL
  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  // Create axios instance with auth header
  const axiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  // Fetch leaves data
  const fetchLeaves = useCallback(async () => {
    try {
      setLoading(true);
      console.log("📋 Fetching leaves data...");

      // Fetch my leaves using the api object
      try {
        const response = await api.leaveApi.getMyLeaves();
        if (response && response.success) {
          console.log(
            "✅ Leaves fetched:",
            response.data?.length || 0,
            "records",
          );
          setLeaves(response.data || []);
        } else {
          console.warn("⚠️ No leaves data received");
          setLeaves([]);
        }
      } catch (error) {
        console.error("❌ Error fetching leaves:", error);
        toast.error("Failed to load your leaves");
        setLeaves([]);
      }

      // Fetch leave statistics
      try {
        const statsResponse = await api.leaveApi.getLeaveStats();
        if (statsResponse && statsResponse.success) {
          console.log("📊 Stats fetched:", statsResponse.data);
          setLeaveStats(statsResponse.data);
        } else {
          console.warn("⚠️ No stats data received, using defaults");
        }
      } catch (error) {
        console.error("❌ Error fetching leave stats:", error);
        // Use default stats
      }
    } catch (error) {
      console.error("❌ Error in fetchLeaves:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Calculate days between dates
  const calculateDays = () => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      
      // Validate dates
      if (end < start) {
        return 0;
      }
      
      const diffTime = Math.abs(end - start);
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive
    }
    return 0;
  };

  // Validate form data
  const validateForm = () => {
    if (!formData.startDate || !formData.endDate || !formData.reason.trim()) {
      toast.error("Please fill in all required fields");
      return false;
    }

    const days = calculateDays();
    if (days <= 0) {
      toast.error("End date must be after start date");
      return false;
    }

    if (formData.reason.length > 500) {
      toast.error("Reason must be 500 characters or less");
      return false;
    }

    if (formData.leaveType === "Annual Leave" && days > leaveStats.remainingDays) {
      toast.error(`You only have ${leaveStats.remainingDays} days remaining`);
      return false;
    }

    return true;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      // Prepare leave data
      const leaveData = {
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason.trim(),
        emergencyContact: formData.emergencyContact.trim() || "",
        contactNumber: formData.contactNumber.trim() || "",
        numberOfDays: calculateDays(),
      };

      console.log("📤 Submitting leave request:", leaveData);

      // FIXED: Use axiosInstance directly for API call
      const response = await axiosInstance.post("/api/leaves", leaveData);

      if (response.data && response.data.success) {
        toast.success("Leave application submitted successfully!");
        console.log("✅ Leave submitted successfully:", response.data);

        // Reset form
        setFormData({
          leaveType: "Annual Leave",
          startDate: "",
          endDate: "",
          reason: "",
          emergencyContact: "",
          contactNumber: "",
        });

        setShowForm(false);
        fetchLeaves(); // Refresh the list
      } else {
        const errorMsg = response.data?.message || "Failed to submit leave application";
        toast.error(errorMsg);
        console.error("❌ Server error:", response.data);
      }
    } catch (error) {
      console.error("❌ Error submitting leave:", error);

      // Detailed error handling
      if (error.response) {
        console.error("📡 Server response:", {
          status: error.response.status,
          data: error.response.data,
          url: error.response.config?.url,
        });

        if (error.response.status === 401) {
          toast.error("Session expired. Please login again.");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/login";
          return;
        }

        if (error.response.status === 400) {
          const validationError = error.response.data?.error || error.response.data?.message;
          toast.error(validationError || "Validation error. Please check your input.");
          return;
        }

        const errorMessage =
          error.response.data?.message ||
          error.response.data?.error ||
          `Server error: ${error.response.status}`;
        toast.error(errorMessage);
      } else if (error.request) {
        console.error("❌ No response received from server");
        toast.error("Cannot connect to server. Please check your connection.");
      } else {
        console.error("❌ Request setup error:", error.message);
        toast.error("Failed to submit leave application. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete leave
  const handleDelete = async (leaveId) => {
    if (
      !window.confirm("Are you sure you want to delete this leave application?")
    ) {
      return;
    }

    try {
      const response = await axiosInstance.delete(`/api/leaves/${leaveId}`);

      if (response.data.success) {
        toast.success("Leave application deleted");
        fetchLeaves(); // Refresh the list
      } else {
        toast.error(response.data.message || "Failed to delete leave");
      }
    } catch (error) {
      console.error("Error deleting leave:", error);
      toast.error("Failed to delete leave application");
    }
  };

  // Cancel leave
  const handleCancel = async (leaveId) => {
    if (
      !window.confirm("Are you sure you want to cancel this leave application?")
    ) {
      return;
    }

    try {
      const response = await axiosInstance.put(`/api/leaves/${leaveId}/cancel`);

      if (response.data.success) {
        toast.success("Leave application cancelled");
        fetchLeaves(); // Refresh the list
      } else {
        toast.error(response.data.message || "Failed to cancel leave");
      }
    } catch (error) {
      console.error("Error cancelling leave:", error);
      toast.error("Failed to cancel leave application");
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Get tomorrow's date for min date validation
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  };

  // Get status badge
  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: {
        color: "bg-yellow-100 text-yellow-800 border border-yellow-200",
        label: "Pending",
        icon: (
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        ),
      },
      approved: {
        color: "bg-green-100 text-green-800 border border-green-200",
        label: "Approved",
        icon: (
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        ),
      },
      rejected: {
        color: "bg-red-100 text-red-800 border border-red-200",
        label: "Rejected",
        icon: (
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ),
      },
      cancelled: {
        color: "bg-gray-100 text-gray-800 border border-gray-200",
        label: "Cancelled",
        icon: (
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ),
      },
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <div
        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.icon}
        <span>{config.label}</span>
      </div>
    );
  };

  // Get status actions
  const getStatusActions = (leave) => {
    if (leave.status === "pending") {
      return (
        <div className="flex space-x-2">
          <button
            onClick={() => handleCancel(leave._id)}
            className="text-orange-600 hover:text-orange-900 p-1 hover:bg-orange-50 rounded transition-colors"
            title="Cancel"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
              />
            </svg>
          </button>
          <button
            onClick={() => handleDelete(leave._id)}
            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded transition-colors"
            title="Delete"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      );
    }
    return (
      <button
        onClick={() => handleDelete(leave._id)}
        className="text-gray-400 hover:text-red-600 p-1 hover:bg-gray-50 rounded transition-colors"
        title="Delete"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      </button>
    );
  };

  // Calculate leave usage percentage
  const calculateUsagePercentage = () => {
    const maxDays = 20; // Annual leave days
    const usedDays = maxDays - leaveStats.remainingDays;
    return Math.min(100, Math.round((usedDays / maxDays) * 100));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Leave Requests</h1>
            <p className="opacity-90">
              Manage and track your leave applications
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center px-4 py-2 bg-white text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transition-colors shadow-md"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              APPLY FOR LEAVE
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Leaves</p>
              <p className="text-2xl font-bold text-gray-800">
                {leaveStats.total}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <svg
                className="h-6 w-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Approved</p>
              <p className="text-2xl font-bold text-green-600">
                {leaveStats.approved}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <svg
                className="h-6 w-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">
                {leaveStats.pending}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <svg
                className="h-6 w-6 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">
                Remaining Days
              </p>
              <div className="flex items-baseline">
                <p className="text-2xl font-bold text-purple-600">
                  {leaveStats.remainingDays}
                </p>
                <span className="text-sm text-gray-500 ml-2">/ 20 days</span>
              </div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${calculateUsagePercentage()}%` }}
                ></div>
              </div>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <svg
                className="h-6 w-6 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Application Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  Apply for Leave
                </h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl p-1 hover:bg-gray-100 rounded transition-colors"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {/* Leave Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Leave Type *
                    </label>
                    <select
                      name="leaveType"
                      value={formData.leaveType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      required
                    >
                      <option value="Annual Leave">Annual Leave</option>
                      <option value="Sick Leave">Sick Leave</option>
                      <option value="Maternity Leave">Maternity Leave</option>
                      <option value="Paternity Leave">Paternity Leave</option>
                      <option value="Emergency Leave">Emergency Leave</option>
                      <option value="Study Leave">Study Leave</option>
                      <option value="Unpaid Leave">Unpaid Leave</option>
                    </select>
                  </div>

                  {/* Days */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Days *
                    </label>
                    <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-blue-600">
                          {calculateDays()}{" "}
                          {calculateDays() === 1 ? "day" : "days"}
                        </span>
                        <span className="text-sm text-gray-500">
                          (calculated)
                        </span>
                      </div>
                      {formData.leaveType === "Annual Leave" && calculateDays() > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          Remaining: {leaveStats.remainingDays - calculateDays()} days
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      required
                      min={getTomorrowDate()}
                    />
                    {formData.startDate && (
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(formData.startDate)}
                      </p>
                    )}
                  </div>

                  {/* End Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date *
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      required
                      min={
                        formData.startDate || getTomorrowDate()
                      }
                    />
                    {formData.endDate && (
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(formData.endDate)}
                      </p>
                    )}
                  </div>

                  {/* Emergency Contact */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Emergency Contact Name
                    </label>
                    <input
                      type="text"
                      name="emergencyContact"
                      value={formData.emergencyContact}
                      onChange={handleInputChange}
                      placeholder="Contact person name"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    />
                  </div>

                  {/* Contact Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Number
                    </label>
                    <input
                      type="text"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleInputChange}
                      placeholder="Phone number"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    />
                  </div>
                </div>

                {/* Reason */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Leave *
                  </label>
                  <textarea
                    name="reason"
                    value={formData.reason}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Please provide details about your leave..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition resize-none"
                    required
                    maxLength="500"
                  />
                  <div className="flex justify-between mt-1">
                    <p className="text-xs text-gray-500">
                      {formData.reason.length}/500 characters
                    </p>
                    {formData.reason.length >= 500 && (
                      <p className="text-xs text-red-500">Character limit reached</p>
                    )}
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-lg mb-6 border border-blue-200">
                  <h3 className="font-semibold text-blue-800 mb-3 flex items-center">
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    Leave Summary
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="bg-white p-3 rounded-lg">
                      <div className="text-gray-600">Type</div>
                      <div className="font-medium text-blue-700">
                        {formData.leaveType}
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded-lg">
                      <div className="text-gray-600">Duration</div>
                      <div className="font-medium text-blue-700">
                        {calculateDays()} days
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded-lg">
                      <div className="text-gray-600">From</div>
                      <div className="font-medium text-blue-700">
                        {formData.startDate
                          ? formatDate(formData.startDate)
                          : "Not set"}
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded-lg">
                      <div className="text-gray-600">To</div>
                      <div className="font-medium text-blue-700">
                        {formData.endDate
                          ? formatDate(formData.endDate)
                          : "Not set"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center shadow-md"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Submit Leave Application
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Leaves Table */}
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">
              Leave History
            </h2>
            <button
              onClick={fetchLeaves}
              className="text-blue-600 hover:text-blue-800 flex items-center text-sm font-medium transition-colors"
              disabled={loading}
            >
              <svg
                className={`w-4 h-4 mr-1 ${loading ? "animate-spin" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {leaves.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-300 mb-4">
              <svg
                className="h-20 w-20 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">
              No leave records found
            </h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              You haven't applied for any leaves yet. Click the button below to
              apply for your first leave.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-colors shadow-md"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              APPLY FOR YOUR FIRST LEAVE
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Leave Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date Range
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Days
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Applied On
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {leaves.map((leave) => (
                  <tr
                    key={leave._id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div
                          className={`p-2 rounded-lg ${leave.leaveType === "Sick Leave" ? "bg-red-50" : leave.leaveType === "Annual Leave" ? "bg-blue-50" : "bg-green-50"}`}
                        >
                          <svg
                            className={`w-5 h-5 ${leave.leaveType === "Sick Leave" ? "text-red-600" : leave.leaveType === "Annual Leave" ? "text-blue-600" : "text-green-600"}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <div className="font-medium text-gray-900">
                            {leave.leaveType}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="font-medium text-gray-900">
                          {formatDate(leave.startDate)}
                        </div>
                        <div className="text-sm text-gray-500">
                          to {formatDate(leave.endDate)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-center">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-800 font-bold">
                          {leave.numberOfDays}
                        </span>
                        <div className="text-xs text-gray-500 mt-1">days</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="text-gray-900 truncate" title={leave.reason}>
                          {leave.reason}
                        </p>
                        {leave.emergencyContact && (
                          <p className="text-xs text-gray-500 mt-1">
                            Contact: {leave.emergencyContact}{" "}
                            {leave.contactNumber && `(${leave.contactNumber})`}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(leave.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-gray-900">
                          {formatDate(leave.createdAt)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(leave.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            // View details - you can implement a modal for details
                            toast.info(
                              `Viewing details for ${leave.leaveType} leave`,
                            );
                          }}
                          className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded transition-colors"
                          title="View Details"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        </button>
                        {getStatusActions(leave)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Information Card */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg
              className="h-8 w-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-medium text-green-800">
              Leave Policy Information
            </h3>
            <div className="mt-2 text-sm text-green-700">
              <ul className="list-disc pl-5 space-y-1">
                <li>Annual Leave: 20 days per year</li>
                <li>Sick Leave: Unlimited with medical certificate</li>
                <li>Emergency Leave: Up to 5 days per year</li>
                <li>
                  Leave applications should be submitted at least 3 working days
                  in advance
                </li>
                <li>
                  For leaves longer than 5 days, please contact HR department
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaves;