import React, { useState, useEffect } from 'react';
import {
  FileText, BarChart, Download, Filter, Search, Calendar,
  Eye, Edit, Trash2, Users, TrendingUp, Clock, CheckCircle,
  XCircle, AlertCircle, RefreshCw, MoreVertical, Plus
} from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth } from 'date-fns';
import toast from 'react-hot-toast';
import admin_reportAPI from '../../../api/admin.report.api';

const ReportManagement = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({
    startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
  });
  const [selectedReport, setSelectedReport] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    thisMonth: 0,
    avgCompletion: 0,
  });

  useEffect(() => {
    fetchReports();
    fetchStats();
  }, [dateRange]);

  useEffect(() => {
    filterReports();
  }, [reports, search, typeFilter, statusFilter]);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const response = await  admin_reportAPI.getAllReports(dateRange);
      setReports(response.data.data || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
      setReports(generateMockReports());
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await admin_reportAPI.getReportStats?.(dateRange);
      if (response?.data?.data) {
        setStats(response.data.data);
      } else {
        calculateStats();
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      calculateStats();
    }
  };

  const calculateStats = () => {
    const total = reports.length;
    const approved = reports.filter(r => r.status === 'approved').length;
    const pending = reports.filter(r => r.status === 'pending').length;
    const rejected = reports.filter(r => r.status === 'rejected').length;
    
    const thisMonth = reports.filter(r => {
      const reportDate = parseISO(r.createdAt);
      return reportDate.getMonth() === new Date().getMonth();
    }).length;

    const completedReports = reports.filter(r => r.status === 'approved');
    const totalCompletion = completedReports.reduce((sum, r) => sum + (r.completionRate || 0), 0);
    const avgCompletion = completedReports.length > 0 ? (totalCompletion / completedReports.length).toFixed(1) : 0;

    setStats({
      total,
      approved,
      pending,
      rejected,
      thisMonth,
      avgCompletion,
    });
  };

  const filterReports = () => {
    let filtered = reports;

    if (search) {
      filtered = filtered.filter(report =>
        report.title?.toLowerCase().includes(search.toLowerCase()) ||
        report.employee?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        report.description?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(report => report.type === typeFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(report => report.status === statusFilter);
    }

    setFilteredReports(filtered);
  };

  const handleApprove = async (reportId) => {
    try {
      await   admin_reportAPI.approveReport(reportId);
      toast.success('Report approved successfully');
      fetchReports();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve report');
    }
  };

  const handleReject = async (reportId) => {
    try {
      await   admin_reportAPI.rejectReport(reportId);
      toast.success('Report rejected successfully');
      fetchReports();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject report');
    }
  };

  const handleDelete = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;

    try {
      await   admin_reportAPI.deleteReport(reportId);
      toast.success('Report deleted successfully');
      fetchReports();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete report');
    }
  };

  const handleExport = () => {
    toast.success('Export functionality will be implemented');
  };

  const handleRefresh = () => {
    fetchReports();
    fetchStats();
    toast.success('Data refreshed');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      case 'reviewed': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      case 'reviewed': return <AlertCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'weekly': return 'bg-blue-100 text-blue-800';
      case 'monthly': return 'bg-green-100 text-green-800';
      case 'quarterly': return 'bg-purple-100 text-purple-800';
      case 'annual': return 'bg-yellow-100 text-yellow-800';
      case 'project': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const generateMockReports = () => {
    return [
      {
        _id: '1',
        title: 'Weekly Progress Report',
        type: 'weekly',
        description: 'Weekly progress update for Project Alpha',
        employee: {
          _id: 'e1',
          fullName: 'John Doe',
          employeeId: 'EMP001',
          department: 'Engineering',
        },
        status: 'approved',
        createdAt: '2024-01-15',
        dueDate: '2024-01-20',
        completionRate: 85,
        metrics: {
          tasksCompleted: 12,
          hoursWorked: 40,
        },
      },
      {
        _id: '2',
        title: 'Monthly Performance Report',
        type: 'monthly',
        description: 'Monthly performance metrics and analysis',
        employee: {
          _id: 'e2',
          fullName: 'Jane Smith',
          employeeId: 'EMP002',
          department: 'Marketing',
        },
        status: 'pending',
        createdAt: '2024-01-10',
        dueDate: '2024-01-31',
        completionRate: 60,
        metrics: {
          tasksCompleted: 8,
          hoursWorked: 35,
        },
      },
    ];
  };

  const reportTypes = [
    'weekly',
    'monthly',
    'quarterly',
    'annual',
    'project',
    'ad-hoc',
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
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Report Management</h1>
              <p className="text-gray-600">Manage and review employee reports</p>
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
                Export Reports
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Reports</p>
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
                  <p className="text-sm text-gray-600 mb-1">Avg Completion</p>
                  <p className="text-xl md:text-2xl font-bold text-indigo-600">{stats.avgCompletion}%</p>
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
                  placeholder="Search by title, employee, or description..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                {reportTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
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
                <option value="reviewed">Reviewed</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl"
                />
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Report</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Employee</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Type</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Created</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Due Date</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Completion</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredReports.length > 0 ? filteredReports.map((report) => (
                  <tr key={report._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 md:px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{report.title}</p>
                        <p className="text-sm text-gray-600 truncate max-w-xs">{report.description}</p>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                          <Users className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{report.employee?.fullName}</p>
                          <p className="text-sm text-gray-600">{report.employee?.department}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm capitalize ${getTypeColor(report.type)}`}>
                        {report.type}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">{format(parseISO(report.createdAt), 'MMM dd, yyyy')}</p>
                        <p className="text-gray-600">{format(parseISO(report.createdAt), 'hh:mm a')}</p>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">
                          {report.dueDate ? format(parseISO(report.dueDate), 'MMM dd, yyyy') : 'N/A'}
                        </p>
                        {report.dueDate && new Date(report.dueDate) < new Date() && report.status !== 'approved' && (
                          <p className="text-xs text-red-600">Overdue</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className={`flex items-center px-3 py-1 rounded-full text-sm ${getStatusColor(report.status)}`}>
                        {getStatusIcon(report.status)}
                        <span className="ml-2 capitalize">{report.status}</span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${report.completionRate || 0}%` }}
                        />
                      </div>
                      <p className="text-xs text-center mt-1">{report.completionRate || 0}%</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedReport(report);
                            setShowDetailModal(true);
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4 text-gray-600" />
                        </button>
                        {report.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(report._id)}
                              className="p-2 hover:bg-green-100 rounded-lg transition"
                              title="Approve"
                            >
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            </button>
                            <button
                              onClick={() => handleReject(report._id)}
                              className="p-2 hover:bg-red-100 rounded-lg transition"
                              title="Reject"
                            >
                              <XCircle className="h-4 w-4 text-red-600" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDelete(report._id)}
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
                        <FileText className="h-8 w-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No reports found</h3>
                      <p className="text-gray-600">Try adjusting your filters or date range.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Report Detail Modal */}
      {showDetailModal && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedReport.title}</h2>
                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(selectedReport.status)}`}>
                    {selectedReport.status}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm ${getTypeColor(selectedReport.type)}`}>
                    {selectedReport.type}
                  </span>
                  <span className="text-gray-600">
                    Created: {format(parseISO(selectedReport.createdAt), 'MMM dd, yyyy')}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedReport(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <XCircle className="h-6 w-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-8">
              {/* Employee Info */}
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="flex items-center">
                  <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedReport.employee?.fullName}</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {selectedReport.employee?.employeeId}
                      </span>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        {selectedReport.employee?.department}
                      </span>
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                        {selectedReport.employee?.position}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Report Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <div className="bg-gray-50 rounded-xl p-6">
                  <p className="text-gray-700">{selectedReport.description}</p>
                </div>
              </div>

              {/* Metrics */}
              {selectedReport.metrics && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Metrics</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(selectedReport.metrics).map(([key, value]) => (
                      <div key={key} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
                        <p className="text-sm text-gray-600 capitalize mb-1">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {typeof value === 'number' ? value.toFixed(1) : value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                        <Calendar className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Created</p>
                        <p className="text-sm text-gray-600">{format(parseISO(selectedReport.createdAt), 'MMM dd, yyyy hh:mm a')}</p>
                      </div>
                    </div>
                  </div>
                  
                  {selectedReport.submittedDate && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center mr-3">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">Submitted</p>
                          <p className="text-sm text-gray-600">{format(parseISO(selectedReport.submittedDate), 'MMM dd, yyyy hh:mm a')}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {selectedReport.reviewedDate && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center mr-3">
                          <Eye className="h-4 w-4 text-yellow-600" />
                        </div>
                        <div>
                          <p className="font-medium">Reviewed</p>
                          <p className="text-sm text-gray-600">{format(parseISO(selectedReport.reviewedDate), 'MMM dd, yyyy hh:mm a')}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {selectedReport.dueDate && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center mr-3">
                          <Clock className="h-4 w-4 text-red-600" />
                        </div>
                        <div>
                          <p className="font-medium">Due Date</p>
                          <p className="text-sm text-gray-600">{format(parseISO(selectedReport.dueDate), 'MMM dd, yyyy')}</p>
                          {new Date(selectedReport.dueDate) < new Date() && selectedReport.status !== 'approved' && (
                            <p className="text-xs text-red-600">Overdue</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 pt-6 border-t">
                {selectedReport.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        handleApprove(selectedReport._id);
                        setShowDetailModal(false);
                      }}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition"
                    >
                      Approve Report
                    </button>
                    <button
                      onClick={() => {
                        handleReject(selectedReport._id);
                        setShowDetailModal(false);
                      }}
                      className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 text-white py-3 rounded-xl font-semibold hover:from-red-600 hover:to-rose-700 transition"
                    >
                      Reject Report
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    setSelectedReport(null);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportManagement;