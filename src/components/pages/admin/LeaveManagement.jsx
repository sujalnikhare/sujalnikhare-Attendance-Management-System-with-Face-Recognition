// frontend/src/components/pages/admin/LeaveManagement.jsx
import React, { useState, useEffect } from 'react';
import {
  Calendar, Clock, CheckCircle, XCircle, AlertCircle, Users,
  Download, Filter, Search, Eye, Edit, Trash2, FileText,
  TrendingUp, RefreshCw, User, Mail, Phone, Building,
  MessageSquare
} from 'lucide-react';
import { format, parseISO, differenceInDays, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import leaveApi from '../../../api/leave.api';
import adminApi from '../../../api/admin.leave.api';

const LeaveManagement = () => {
  const { user } = useSelector((state) => state.auth);
  const [leaves, setLeaves] = useState([]);
  const [filteredLeaves, setFilteredLeaves] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState('');
  const [comments, setComments] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0,
    thisMonth: 0,
    avgLeaveDays: 0,
  });

  useEffect(() => {
    fetchLeaves();
  }, []);

  useEffect(() => {
    filterLeaves();
  }, [leaves, search, statusFilter, typeFilter, dateRange]);

  const fetchLeaves = async () => {
    setIsLoading(true);
    try {
      const response = await leaveApi.getAllLeaves();
      if (response.success) {
        setLeaves(response.data || []);
        setStats({
          pending: response.stats?.pending || 0,
          approved: response.stats?.approved || 0,
          rejected: response.stats?.rejected || 0,
          total: response.stats?.total || 0,
          thisMonth: response.thisMonth || 0,
          avgLeaveDays: response.avgDays || 0
        });
      }
    } catch (error) {
      console.error('Error fetching leaves:', error);
      toast.error('Failed to load leave data');
    } finally {
      setIsLoading(false);
    }
  };

  const filterLeaves = () => {
    let filtered = leaves;

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(leave => {
        const employeeName = leave.employeeId?.fullname || leave.employeeName || '';
        const employeeId = leave.employeeId?.employeeId || '';
        const department = leave.employeeId?.department || leave.department || '';
        const reason = leave.reason || '';
        
        return (
          employeeName.toLowerCase().includes(searchLower) ||
          employeeId.toLowerCase().includes(searchLower) ||
          department.toLowerCase().includes(searchLower) ||
          leave.leaveType?.toLowerCase().includes(searchLower) ||
          reason.toLowerCase().includes(searchLower)
        );
      });
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(leave => leave.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(leave => leave.leaveType === typeFilter);
    }

    if (dateRange.startDate) {
      filtered = filtered.filter(leave => 
        new Date(leave.startDate) >= new Date(dateRange.startDate)
      );
    }

    if (dateRange.endDate) {
      filtered = filtered.filter(leave => 
        new Date(leave.endDate) <= new Date(dateRange.endDate)
      );
    }

    setFilteredLeaves(filtered);
  };

  const handleApprove = async (leaveId) => {
    setActionType('approve');
    setSelectedLeave(leaves.find(l => l._id === leaveId));
    setShowActionModal(true);
  };

  const handleReject = async (leaveId) => {
    setActionType('reject');
    setSelectedLeave(leaves.find(l => l._id === leaveId));
    setShowActionModal(true);
  };

  const confirmAction = async () => {
    try {
      if (actionType === 'approve') {
        await leaveApi.approveLeave(selectedLeave._id, comments);
        toast.success('Leave approved successfully');
      } else if (actionType === 'reject') {
        if (!rejectionReason.trim()) {
          toast.error('Please provide a rejection reason');
          return;
        }
        await leaveApi.rejectLeave(selectedLeave._id, rejectionReason);
        toast.success('Leave rejected successfully');
      }

      // Refresh data
      fetchLeaves();
      setShowActionModal(false);
      setShowDetailModal(false);
      setComments('');
      setRejectionReason('');
      setActionType('');
      setSelectedLeave(null);
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to ${actionType} leave`);
    }
  };

  const handleDelete = async (leaveId) => {
    if (!window.confirm('Are you sure you want to delete this leave request?')) return;

    try {
      await leaveApi.deleteLeave(leaveId);
      toast.success('Leave deleted successfully');
      fetchLeaves();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete leave');
    }
  };

  const handleExport = () => {
    toast.success('Export functionality will be implemented');
  };

  const handleRefresh = () => {
    fetchLeaves();
    toast.success('Data refreshed');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      case 'cancelled': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const leaveTypes = [
    'Annual Leave',
    'Sick Leave',
    'Maternity Leave',
    'Paternity Leave',
    'Emergency Leave',
    'Study Leave',
    'Unpaid Leave'
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Leave Management</h1>
              <p className="text-gray-600">Manage employee leave requests</p>
            </div>
            <div className="flex gap-2 mt-4 md:mt-0">
              <button
                onClick={handleRefresh}
                className="px-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition flex items-center"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>
              <button
                onClick={handleExport}
                className="px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition flex items-center"
              >
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Leaves</p>
                  <p className="text-xl md:text-2xl font-bold text-blue-600">{stats.total}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-yellow-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Pending</p>
                  <p className="text-xl md:text-2xl font-bold text-yellow-600">{stats.pending}</p>
                </div>
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Approved</p>
                  <p className="text-xl md:text-2xl font-bold text-green-600">{stats.approved}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-red-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Rejected</p>
                  <p className="text-xl md:text-2xl font-bold text-red-600">{stats.rejected}</p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">This Month</p>
                  <p className="text-xl md:text-2xl font-bold text-purple-600">{stats.thisMonth}</p>
                </div>
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-indigo-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Avg Days</p>
                  <p className="text-xl md:text-2xl font-bold text-indigo-600">{stats.avgLeaveDays}</p>
                </div>
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-indigo-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 md:p-6 mb-6 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search employee, ID, or reason..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Leave Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                {leaveTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <select
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === 'custom') return;
                  
                  const today = new Date();
                  let startDate = '';
                  let endDate = '';
                  
                  switch (value) {
                    case 'today':
                      startDate = endDate = format(today, 'yyyy-MM-dd');
                      break;
                    case 'week':
                      startDate = format(today, 'yyyy-MM-dd');
                      endDate = format(new Date(today.setDate(today.getDate() + 7)), 'yyyy-MM-dd');
                      break;
                    case 'month':
                      startDate = format(new Date(today.getFullYear(), today.getMonth(), 1), 'yyyy-MM-dd');
                      endDate = format(new Date(today.getFullYear(), today.getMonth() + 1, 0), 'yyyy-MM-dd');
                      break;
                  }
                  
                  setDateRange({ startDate, endDate });
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Range</option>
                <option value="today">Today</option>
                <option value="week">Next 7 Days</option>
                <option value="month">This Month</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
          </div>
          
          {dateRange.startDate && dateRange.endDate && (
            <div className="mt-4 flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                />
              </div>
            </div>
          )}
        </div>

        {/* Leaves Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Employee</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Leave Type</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Date Range</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Days</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Reason</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Applied On</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLeaves.length > 0 ? filteredLeaves.map((leave) => (
                  <tr key={leave._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {leave.employeeId?.fullname || leave.employeeName}
                          </p>
                          <p className="text-sm text-gray-600">
                            {leave.employeeId?.employeeId ? `${leave.employeeId.employeeId} • ` : ''}
                            {leave.employeeId?.department || leave.department}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {leave.leaveType}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">
                          {format(new Date(leave.startDate), 'MMM dd')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')}
                        </p>
                        <p className="text-gray-600">
                          {differenceInDays(new Date(leave.endDate), new Date(leave.startDate)) + 1} days
                        </p>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-center">
                        <span className="font-bold text-lg">{leave.numberOfDays}</span>
                        <p className="text-xs text-gray-600">days</p>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="text-sm text-gray-900 truncate max-w-xs">{leave.reason}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">{format(new Date(leave.createdAt), 'MMM dd, yyyy')}</p>
                        <p className="text-gray-600">{format(new Date(leave.createdAt), 'hh:mm a')}</p>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className={`flex items-center px-3 py-1 rounded-full text-sm ${getStatusColor(leave.status)}`}>
                        {getStatusIcon(leave.status)}
                        <span className="ml-2 capitalize">{leave.status}</span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedLeave(leave);
                            setShowDetailModal(true);
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4 text-gray-600" />
                        </button>
                        {leave.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(leave._id)}
                              className="p-2 hover:bg-green-100 rounded-lg transition"
                              title="Approve"
                            >
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            </button>
                            <button
                              onClick={() => handleReject(leave._id)}
                              className="p-2 hover:bg-red-100 rounded-lg transition"
                              title="Reject"
                            >
                              <XCircle className="h-4 w-4 text-red-600" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDelete(leave._id)}
                          className="p-2 hover:bg-red-100 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Calendar className="h-8 w-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No leave requests found</h3>
                      <p className="text-gray-600">Try adjusting your filters or date range.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Leave Detail Modal */}
      {showDetailModal && selectedLeave && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Leave Request Details</h2>
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${getStatusColor(selectedLeave.status)}`}>
                  {getStatusIcon(selectedLeave.status)}
                  <span className="ml-2 capitalize">{selectedLeave.status}</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedLeave(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <XCircle className="h-6 w-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Employee Info */}
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="flex items-center">
                  <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                    <User className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {selectedLeave.employeeId?.fullname || selectedLeave.employeeName}
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedLeave.employeeId?.employeeId && (
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                          {selectedLeave.employeeId.employeeId}
                        </span>
                      )}
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        {selectedLeave.employeeId?.department || selectedLeave.department}
                      </span>
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                        {selectedLeave.employeeId?.position || 'Employee'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Leave Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                  <h3 className="font-semibold text-gray-900 mb-4">Leave Information</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Leave Type:</span>
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {selectedLeave.leaveType}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Start Date:</span>
                      <span className="font-medium">{format(new Date(selectedLeave.startDate), 'MMM dd, yyyy')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">End Date:</span>
                      <span className="font-medium">{format(new Date(selectedLeave.endDate), 'MMM dd, yyyy')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Number of Days:</span>
                      <span className="font-bold text-lg">{selectedLeave.numberOfDays}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
                  <h3 className="font-semibold text-gray-900 mb-4">Application Details</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Applied On:</span>
                      <span className="font-medium">{format(new Date(selectedLeave.createdAt), 'MMM dd, yyyy')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Applied At:</span>
                      <span className="font-medium">{format(new Date(selectedLeave.createdAt), 'hh:mm a')}</span>
                    </div>
                    {selectedLeave.approvedAt && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Approved On:</span>
                        <span className="font-medium">{format(new Date(selectedLeave.approvedAt), 'MMM dd, yyyy')}</span>
                      </div>
                    )}
                    {selectedLeave.approvedBy && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Approved By:</span>
                        <span className="font-medium">{selectedLeave.approvedBy?.fullname || selectedLeave.approvedBy}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Reason and Contact */}
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Reason for Leave</h3>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-gray-700">{selectedLeave.reason}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Emergency Contact</h3>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-gray-700">{selectedLeave.emergencyContact || 'Not provided'}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Contact Number</h3>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-gray-700">{selectedLeave.contactNumber || 'Not provided'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              {selectedLeave.status === 'pending' && (
                <div className="flex gap-4 pt-6 border-t">
                  <button
                    onClick={() => handleApprove(selectedLeave._id)}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition"
                  >
                    Approve Leave
                  </button>
                  <button
                    onClick={() => handleReject(selectedLeave._id)}
                    className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 text-white py-3 rounded-xl font-semibold hover:from-red-600 hover:to-rose-700 transition"
                  >
                    Reject Leave
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Modal (Approve/Reject) */}
      {showActionModal && selectedLeave && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {actionType === 'approve' ? 'Approve Leave' : 'Reject Leave'}
                </h2>
                <p className="text-gray-600">
                  For {selectedLeave.employeeId?.fullname || selectedLeave.employeeName}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowActionModal(false);
                  setActionType('');
                  setComments('');
                  setRejectionReason('');
                  setSelectedLeave(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <XCircle className="h-6 w-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              {actionType === 'approve' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comments (Optional)
                  </label>
                  <textarea
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                    rows="3"
                    placeholder="Add any comments for the employee..."
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rejection Reason *
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
                    rows="3"
                    placeholder="Please provide a reason for rejection..."
                    required
                  />
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => {
                    setShowActionModal(false);
                    setActionType('');
                    setComments('');
                    setRejectionReason('');
                    setSelectedLeave(null);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAction}
                  className={`flex-1 ${
                    actionType === 'approve'
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                      : 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700'
                  } text-white py-3 rounded-xl font-semibold transition`}
                >
                  {actionType === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveManagement;