// src/pages/employee/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  Calendar,
  Clock,
  Target,
  TrendingUp,
  ArrowUpRight,
  CalendarDays,
  Users,
  RefreshCw,
  Bell,
  FileText,
  Briefcase,
} from "lucide-react";
import { format, startOfWeek, endOfWeek, differenceInMinutes } from "date-fns";
import {
  attendanceAPI,
  taskAPI,
  projectAPI,
  leaveAPI,
  dashboardAPI,
} from "../../utils/api";
// import useWebSocket from '../../../hooks/useWebSocket';
import toast from "react-hot-toast";

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [dashboardData, setDashboardData] = useState({
    attendance: null,
    weeklyHours: 0,
    tasks: { completed: 0, pending: 0, total: 0 },
    projects: { active: 0, completed: 0, total: 0 },
    leaves: { upcoming: 0, taken: 0, total: 0 },
    attendanceRate: 0,
    productivity: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Connect to WebSocket for real-time updates - TEMPORARILY DISABLED
  // useWebSocket({
  //   onMessage: handleWebSocketMessage,
  //   reconnect: true,
  // });

  function handleWebSocketMessage(data) {
    if (data.type === "attendance_update") {
      updateAttendanceData(data.payload);
    } else if (data.type === "task_update") {
      updateTaskData(data.payload);
    } else if (data.type === "notification") {
      addNotification(data.payload);
    }
  }

  useEffect(() => {
    fetchDashboardData();

    // Set up real-time polling (optional fallback)
    const interval = setInterval(() => {
      fetchLiveStats();
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const today = format(new Date(), "yyyy-MM-dd");
      const startDate = format(startOfWeek(new Date()), "yyyy-MM-dd");
      const endDate = format(endOfWeek(new Date()), "yyyy-MM-dd");

      // Fetch all data
      const [attendanceRes, weeklyRes, tasksRes] = await Promise.all([
        attendanceAPI.getMyAttendance({ startDate: today, endDate: today }),
        attendanceAPI.getSummary({ startDate, endDate }),
        taskAPI.getMyTasks({ status: "all" }),
      ]);

      const todayAttendance = attendanceRes.data?.[0] || null;
      const weeklyHours = weeklyRes.data?.totalWorkingHours || 0;

      const tasks = tasksRes.data?.tasks || tasksRes.data || [];
      const completedTasks = tasks.filter(
        (task) => task.status === "completed"
      ).length;
      const pendingTasks = tasks.filter((task) =>
        ["pending", "in-progress"].includes(task.status)
      ).length;

      // For now, use mock data for missing endpoints
      setDashboardData({
        attendance: todayAttendance,
        weeklyHours,
        tasks: {
          completed: completedTasks,
          pending: pendingTasks,
          total: tasks.length,
        },
        projects: {
          active: 2, // Mock until project API is ready
          completed: 1,
          total: 3,
        },
        leaves: {
          upcoming: 0, // Mock until leave API is ready
          taken: 2,
          total: 2,
        },
        attendanceRate: 95,
        productivity: 78,
      });

      // Mock recent activity
      setRecentActivity([
        {
          id: 1,
          type: "attendance",
          title: "Checked in",
          time: "Today, 9:15 AM",
          timestamp: new Date(),
        },
        {
          id: 2,
          type: "task",
          title: "Completed project report",
          time: "Yesterday, 3:30 PM",
          timestamp: new Date(Date.now() - 86400000),
        },
      ]);

      setLastUpdated(new Date());
    } catch (error) {
      console.error("Dashboard data error:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLiveStats = async () => {
    try {
      // Simple refresh of key stats
      const today = format(new Date(), "yyyy-MM-dd");
      const attendanceRes = await attendanceAPI.getMyAttendance({
        startDate: today,
        endDate: today,
      });

      setDashboardData((prev) => ({
        ...prev,
        attendance: attendanceRes.data?.[0] || prev.attendance,
      }));
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Live stats error:", error);
    }
  };

  const refreshData = async () => {
    setIsRefreshing(true);
    await fetchDashboardData();
    setIsRefreshing(false);
    toast.success("Dashboard refreshed");
  };

  const updateAttendanceData = (attendance) => {
    setDashboardData((prev) => ({
      ...prev,
      attendance,
      weeklyHours: prev.weeklyHours + (attendance.workingHours || 0),
    }));
    toast.success("Attendance updated!");
  };

  const updateTaskData = (task) => {
    setDashboardData((prev) => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        completed:
          task.status === "completed"
            ? prev.tasks.completed + 1
            : prev.tasks.completed,
        pending:
          task.status !== "completed"
            ? prev.tasks.pending + 1
            : prev.tasks.pending,
      },
    }));
  };

  const addNotification = (notification) => {
    setNotifications((prev) => [notification, ...prev.slice(0, 4)]);
    toast(notification.message, {
      icon: "🔔",
    });
  };

  const handleCheckIn = async () => {
    try {
      const res = await attendanceAPI.checkIn({});
      updateAttendanceData(res.data);
      toast.success("Checked in successfully!");
    } catch (error) {
      toast.error("Check-in failed");
    }
  };

  const handleCheckOut = async () => {
    try {
      const res = await attendanceAPI.checkOut({});
      updateAttendanceData(res.data);
      toast.success("Checked out successfully!");
    } catch (error) {
      toast.error("Check-out failed");
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const getTimeSince = (date) => {
    if (!date) return "Just now";
    const minutes = differenceInMinutes(new Date(), new Date(date));
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return `${Math.floor(minutes / 1440)}d ago`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header with refresh */}
      <div className="flex items-center justify-between">
        <div className="bg-gradient-to-r from-blue-600 to-purple-700 rounded-3xl p-8 text-white shadow-2xl flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                {getGreeting()}, {user?.name || "User"}!
              </h1>
              <p className="text-blue-100 text-lg">
                Here's what's happening with your work today
              </p>
              {lastUpdated && (
                <p className="text-blue-200 text-sm mt-2">
                  Last updated: {getTimeSince(lastUpdated)}
                </p>
              )}
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <button
                onClick={refreshData}
                disabled={isRefreshing}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition"
              >
                <RefreshCw
                  className={`h-5 w-5 ${isRefreshing ? "animate-spin" : ""}`}
                />
              </button>
              <CalendarDays className="h-24 w-24 opacity-20" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Today's Attendance with Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Today's Attendance
            </h3>
            <Calendar className="h-5 w-5 text-blue-500" />
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Check In</span>
              <span
                className={`font-semibold ${
                  dashboardData.attendance?.checkIn
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {dashboardData.attendance?.checkIn
                  ? format(
                      new Date(dashboardData.attendance.checkIn),
                      "hh:mm a"
                    )
                  : "Not checked in"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Check Out</span>
              <span
                className={`font-semibold ${
                  dashboardData.attendance?.checkOut
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {dashboardData.attendance?.checkOut
                  ? format(
                      new Date(dashboardData.attendance.checkOut),
                      "hh:mm a"
                    )
                  : "Not checked out"}
              </span>
            </div>

            {/* Check-in/out buttons */}
            <div className="grid grid-cols-2 gap-2 pt-4">
              {!dashboardData.attendance?.checkIn ? (
                <button
                  onClick={handleCheckIn}
                  className="bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-medium transition"
                >
                  Check In
                </button>
              ) : (
                <div className="text-center py-2 text-green-600 font-medium">
                  ✓ Checked In
                </div>
              )}

              {dashboardData.attendance?.checkIn &&
              !dashboardData.attendance?.checkOut ? (
                <button
                  onClick={handleCheckOut}
                  className="bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg font-medium transition"
                >
                  Check Out
                </button>
              ) : dashboardData.attendance?.checkOut ? (
                <div className="text-center py-2 text-red-600 font-medium">
                  ✓ Checked Out
                </div>
              ) : (
                <div className="text-center py-2 text-gray-400 font-medium">
                  Check in first
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Weekly Hours */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Weekly Hours
            </h3>
            <Clock className="h-5 w-5 text-purple-500" />
          </div>
          <div className="text-center py-4">
            <p className="text-5xl font-bold text-gray-900 mb-2">
              {dashboardData.weeklyHours.toFixed(1)}
            </p>
            <p className="text-gray-600">hours this week</p>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Target: 40 hrs</span>
              <span
                className={`font-medium ${
                  dashboardData.weeklyHours >= 40
                    ? "text-green-600"
                    : "text-yellow-600"
                }`}
              >
                {((dashboardData.weeklyHours / 40) * 100).toFixed(0)}%
              </span>
            </div>
            <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(
                    (dashboardData.weeklyHours / 40) * 100,
                    100
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Tasks Overview */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Tasks Overview
            </h3>
            <Target className="h-5 w-5 text-green-500" />
          </div>
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="text-center p-3 bg-green-50 rounded-xl">
              <p className="text-2xl font-bold text-green-600 mb-1">
                {dashboardData.tasks.completed}
              </p>
              <p className="text-xs text-green-700">Done</p>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-xl">
              <p className="text-2xl font-bold text-yellow-600 mb-1">
                {dashboardData.tasks.pending}
              </p>
              <p className="text-xs text-yellow-700">Pending</p>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-xl">
              <p className="text-2xl font-bold text-blue-600 mb-1">
                {dashboardData.tasks.total}
              </p>
              <p className="text-xs text-blue-700">Total</p>
            </div>
          </div>
          <Link
            to="/employee/tasks"
            className="w-full flex items-center justify-center bg-green-50 text-green-600 hover:bg-green-100 py-2 rounded-xl font-medium transition"
          >
            Manage Tasks
            <ArrowUpRight className="h-4 w-4 ml-2" />
          </Link>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Stats
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Active Projects</span>
              <span className="font-bold text-blue-600">
                {dashboardData.projects.active}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Upcoming Leaves</span>
              <span className="font-bold text-yellow-600">
                {dashboardData.leaves.upcoming}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Attendance Rate</span>
              <span className="font-bold text-green-600">
                {dashboardData.attendanceRate}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Productivity</span>
              <span className="font-bold text-indigo-600">
                {dashboardData.productivity}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-gray-50 to-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Link
            to="/employee/attendance" // Changed from "/attendance"
            className="bg-blue-50 hover:bg-blue-100 text-blue-700 p-4 rounded-xl text-center transition group"
          >
            <Calendar className="h-6 w-6 mx-auto mb-2" />
            <p className="font-medium text-sm">Attendance</p>
          </Link>
          <Link
            to="/employee/tasks" // Changed from "/tasks"
            className="bg-green-50 hover:bg-green-100 text-green-700 p-4 rounded-xl text-center transition group"
          >
            <Target className="h-6 w-6 mx-auto mb-2" />
            <p className="font-medium text-sm">Tasks</p>
          </Link>
          <Link
            to="/employee/projects" // Changed from "/projects"
            className="bg-purple-50 hover:bg-purple-100 text-purple-700 p-4 rounded-xl text-center transition group"
          >
            <Briefcase className="h-6 w-6 mx-auto mb-2" />
            <p className="font-medium text-sm">Projects</p>
          </Link>
          <Link
            to="/employee/reports" // Changed from "/reports"
            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 p-4 rounded-xl text-center transition group"
          >
            <FileText className="h-6 w-6 mx-auto mb-2" />
            <p className="font-medium text-sm">Reports</p>
          </Link>
          <Link
            to="/employee/profile" // Changed from "/profile"
            className="bg-pink-50 hover:bg-pink-100 text-pink-700 p-4 rounded-xl text-center transition group"
          >
            <Users className="h-6 w-6 mx-auto mb-2" />
            <p className="font-medium text-sm">Profile</p>
          </Link>
          <Link
            to="/employee/leaves" // Changed from "/leaves"
            className="bg-yellow-50 hover:bg-yellow-100 text-yellow-700 p-4 rounded-xl text-center transition group"
          >
            <CalendarDays className="h-6 w-6 mx-auto mb-2" />
            <p className="font-medium text-sm">Leaves</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;