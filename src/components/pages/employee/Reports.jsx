import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { 
  FileText, Plus, Search, Calendar, 
  CheckCircle, XCircle, Clock, AlertCircle,
  Eye, Trash2, Send, BarChart, FileEdit, FileCheck
} from 'lucide-react';
import { format, parseISO, isPast } from 'date-fns';
import toast from 'react-hot-toast';
import reportAPI from '../../../api/report.api';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    draft: 0,
    submitted: 0,
    approved: 0,
    rejected: 0,
    overdue: 0,
  });
  const [projects, setProjects] = useState([]);
  const [newReport, setNewReport] = useState({
    title: '',
    type: 'weekly',
    description: '',
    content: '',
    project: '',
    dueDate: '',
    tags: '',
    isPublic: false,
  });

  const { user } = useSelector((state) => state.auth);

  // Fetch initial data
  useEffect(() => {
    fetchReports();
    fetchStats();
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter reports when dependencies change
  useEffect(() => {
    filterReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reports, search, filter, typeFilter]);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const response = await reportAPI.getMyReports();
      setReports(response.data.data || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
      // Set mock data for demo
      setReports(generateMockReports());
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await reportAPI.getReportStats();
      if (response.data.data) {
        const data = response.data.data;
        
        // Calculate stats from the response
        const statusCounts = (data.statusCounts || []).reduce((acc, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {});
        
        const overdueCount = data.overdueReports?.[0]?.count || 0;
        
        setStats({
          total: data.totalReports || reports.length,
          draft: statusCounts.draft || 0,
          submitted: statusCounts.submitted || 0,
          approved: statusCounts.approved || 0,
          rejected: statusCounts.rejected || 0,
          overdue: overdueCount,
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Set mock stats
      setStats({
        total: 15,
        draft: 5,
        submitted: 4,
        approved: 3,
        rejected: 2,
        overdue: 1,
      });
    }
  };

  const fetchProjects = async () => {
    try {
      // Fetch projects from your API
      const response = await reportAPI.getProjects?.();
      setProjects(response?.data?.data || response?.data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setProjects([
        { _id: '1', name: 'Project Alpha' },
        { _id: '2', name: 'Project Beta' },
        { _id: '3', name: 'Project Gamma' },
      ]);
    }
  };

  const filterReports = () => {
    let filtered = reports;

    // Search filter
    if (search) {
      filtered = filtered.filter(report =>
        report.title.toLowerCase().includes(search.toLowerCase()) ||
        report.description.toLowerCase().includes(search.toLowerCase()) ||
        (report.project?.name?.toLowerCase() || '').includes(search.toLowerCase())
      );
    }

    // Status filter
    if (filter !== 'all') {
      filtered = filtered.filter(report => report.status === filter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(report => report.type === typeFilter);
    }

    setFilteredReports(filtered);
  };

  const handleCreateReport = async () => {
    if (!newReport.title.trim() || !newReport.description.trim()) {
      toast.error('Title and description are required');
      return;
    }

    try {
      const reportData = {
        ...newReport,
        tags: newReport.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      };

      await reportAPI.createReport(reportData);
      toast.success('Report created successfully');
      setShowCreateModal(false);
      setNewReport({
        title: '',
        type: 'weekly',
        description: '',
        content: '',
        project: '',
        dueDate: '',
        tags: '',
        isPublic: false,
      });
      fetchReports();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create report');
    }
  };

  const handleSubmitReport = async (reportId) => {
    if (!window.confirm('Are you sure you want to submit this report?')) return;

    try {
      await reportAPI.submitReport(reportId);
      toast.success('Report submitted successfully');
      fetchReports();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit report');
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;

    try {
      await reportAPI.deleteReport(reportId);
      toast.success('Report deleted successfully');
      fetchReports();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete report');
    }
  };

  const handleGenerateMetrics = async (reportId) => {
    try {
      await reportAPI.generateMetrics(reportId);
      toast.success('Metrics generated successfully');
      fetchReports();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate metrics');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'submitted': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'reviewed': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'draft': return <FileEdit className="h-4 w-4" />;
      case 'submitted': return <Send className="h-4 w-4" />;
      case 'reviewed': return <FileCheck className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'weekly': return 'bg-blue-50 text-blue-700';
      case 'monthly': return 'bg-green-50 text-green-700';
      case 'quarterly': return 'bg-purple-50 text-purple-700';
      case 'annual': return 'bg-yellow-50 text-yellow-700';
      case 'project': return 'bg-indigo-50 text-indigo-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  const isReportOverdue = (report) => {
    return report.dueDate && isPast(parseISO(report.dueDate)) && report.status === 'draft';
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return format(parseISO(date), 'MMM dd, yyyy');
  };

  const generateMockReports = () => {
    return [
      {
        _id: '1',
        title: 'Weekly Progress Report',
        type: 'weekly',
        description: 'Weekly progress update for Project Alpha',
        status: 'approved',
        createdAt: '2024-01-15',
        dueDate: '2024-01-20',
        project: { name: 'Project Alpha' },
        metrics: {
          tasksCompleted: 12,
          hoursWorked: 40,
          productivityScore: 85,
        },
      },
      {
        _id: '2',
        title: 'Monthly Performance Report',
        type: 'monthly',
        description: 'Monthly performance metrics and analysis',
        status: 'submitted',
        createdAt: '2024-01-10',
        dueDate: '2024-01-31',
        project: { name: 'Project Beta' },
        metrics: {
          tasksCompleted: 45,
          hoursWorked: 160,
          productivityScore: 78,
        },
      },
      {
        _id: '3',
        title: 'Q4 Project Review',
        type: 'quarterly',
        description: 'Quarterly project review and planning',
        status: 'draft',
        createdAt: '2024-01-05',
        dueDate: '2024-01-25',
        project: { name: 'Project Gamma' },
      },
    ];
  };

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
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Reports</h1>
              <p className="text-gray-600">Create, manage, and track your reports</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 md:mt-0 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 px-6 rounded-xl font-semibold flex items-center shadow-lg hover:shadow-xl transition-all"
            >
              <Plus className="h-5 w-5 mr-2" />
              New Report
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4 mb-6">
            {Object.entries(stats).map(([key, value]) => (
              <div
                key={key}
                className="bg-white rounded-xl p-4 shadow border border-gray-100 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1 capitalize">
                      {key === 'total' ? 'Total Reports' : key}
                    </p>
                    <p className="text-xl md:text-2xl font-bold text-gray-900">{value}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    key === 'total' ? 'bg-blue-100' :
                    key === 'draft' ? 'bg-gray-100' :
                    key === 'submitted' ? 'bg-blue-100' :
                    key === 'approved' ? 'bg-green-100' :
                    key === 'rejected' ? 'bg-red-100' :
                    'bg-yellow-100'
                  }`}>
                    {key === 'total' && <FileText className="h-5 w-5 text-blue-600" />}
                    {key === 'draft' && <FileEdit className="h-5 w-5 text-gray-600" />}
                    {key === 'submitted' && <Send className="h-5 w-5 text-blue-600" />}
                    {key === 'approved' && <CheckCircle className="h-5 w-5 text-green-600" />}
                    {key === 'rejected' && <XCircle className="h-5 w-5 text-red-600" />}
                    {key === 'overdue' && <AlertCircle className="h-5 w-5 text-yellow-600" />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl p-4 md:p-6 mb-6 shadow-lg">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search reports by title, description, or project..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="reviewed">Reviewed</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Types</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="annual">Annual</option>
                <option value="project">Project</option>
                <option value="ad-hoc">Ad-hoc</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reports Content */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Report</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Type</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Project</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Created</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Due Date</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredReports.length > 0 ? filteredReports.map((report) => {
                  const isOverdue = isReportOverdue(report);
                  
                  return (
                    <tr key={report._id || report.id} className="hover:bg-gray-50 transition">
                      <td className="px-4 md:px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{report.title}</p>
                          <p className="text-sm text-gray-600 truncate max-w-xs">{report.description}</p>
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-sm capitalize ${getTypeColor(report.type)}`}>
                          {report.type}
                        </span>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                          {report.project?.name || 'No Project'}
                        </span>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <div className="flex items-center text-gray-700">
                          <Calendar className="h-4 w-4 mr-2" />
                          {formatDate(report.createdAt)}
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <div className={`flex items-center ${isOverdue ? 'text-red-600' : 'text-gray-700'}`}>
                          <Clock className="h-4 w-4 mr-2" />
                          {formatDate(report.dueDate)}
                          {isOverdue && <span className="ml-2 text-xs">(Overdue)</span>}
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <div className={`flex items-center px-3 py-1 rounded-full text-sm ${getStatusColor(report.status)}`}>
                          {getStatusIcon(report.status)}
                          <span className="ml-2 capitalize">{report.status}</span>
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              setSelectedReport(report);
                              setShowViewModal(true);
                            }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                            title="View Report"
                          >
                            <Eye className="h-4 w-4 text-gray-600" />
                          </button>
                          {report.status === 'draft' && (
                            <>
                              <button
                                onClick={() => handleSubmitReport(report._id || report.id)}
                                className="p-2 hover:bg-green-100 rounded-lg transition"
                                title="Submit Report"
                              >
                                <Send className="h-4 w-4 text-green-600" />
                              </button>
                              <button
                                onClick={() => handleGenerateMetrics(report._id || report.id)}
                                className="p-2 hover:bg-blue-100 rounded-lg transition"
                                title="Generate Metrics"
                              >
                                <BarChart className="h-4 w-4 text-blue-600" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleDeleteReport(report._id || report.id)}
                            className="p-2 hover:bg-red-100 rounded-lg transition"
                            title="Delete Report"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <FileText className="h-8 w-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No reports found</h3>
                      <p className="text-gray-600">Try adjusting your filters or create a new report.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create Report Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Create New Report</h2>
                <p className="text-gray-600">Fill in the details to create a new report</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <XCircle className="h-6 w-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={newReport.title}
                  onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter report title"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Report Type *
                  </label>
                  <select
                    value={newReport.type}
                    onChange={(e) => setNewReport({ ...newReport, type: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="weekly">Weekly Report</option>
                    <option value="monthly">Monthly Report</option>
                    <option value="quarterly">Quarterly Report</option>
                    <option value="annual">Annual Report</option>
                    <option value="project">Project Report</option>
                    <option value="ad-hoc">Ad-hoc Report</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project (Optional)
                  </label>
                  <select
                    value={newReport.project}
                    onChange={(e) => setNewReport({ ...newReport, project: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Project</option>
                    {projects.map(project => (
                      <option key={project._id || project.id} value={project._id || project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={newReport.dueDate}
                    onChange={(e) => setNewReport({ ...newReport, dueDate: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex items-center mt-8">
                  <input
                    type="checkbox"
                    checked={newReport.isPublic}
                    onChange={(e) => setNewReport({ ...newReport, isPublic: e.target.checked })}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    Make report public
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={newReport.description}
                  onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter report description"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content *
                </label>
                <textarea
                  value={newReport.content}
                  onChange={(e) => setNewReport({ ...newReport, content: e.target.value })}
                  rows="6"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter report content..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={newReport.tags}
                  onChange={(e) => setNewReport({ ...newReport, tags: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., progress, analysis, metrics"
                />
              </div>

              <div className="flex gap-4 pt-6 border-t">
                <button
                  onClick={handleCreateReport}
                  disabled={!newReport.title.trim() || !newReport.description.trim() || !newReport.content.trim()}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Report
                </button>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Report Modal */}
      {showViewModal && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedReport.title}</h2>
                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(selectedReport.status)} flex items-center`}>
                    {getStatusIcon(selectedReport.status)}
                    <span className="ml-2 capitalize">{selectedReport.status}</span>
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm ${getTypeColor(selectedReport.type)}`}>
                    {selectedReport.type}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowViewModal(false);
                  setSelectedReport(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <XCircle className="h-6 w-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-8">
              {/* Report Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Created By</h3>
                  <p className="text-gray-900 font-medium">
                    {selectedReport.createdBy?.fullName || user?.fullName || 'You'}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Created Date</h3>
                  <p className="text-gray-900">{formatDate(selectedReport.createdAt)}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Due Date</h3>
                  <p className={`${isReportOverdue(selectedReport) ? 'text-red-600' : 'text-gray-900'}`}>
                    {formatDate(selectedReport.dueDate) || 'No due date'}
                  </p>
                </div>
                {selectedReport.project && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Project</h3>
                    <p className="text-gray-900">{selectedReport.project.name}</p>
                  </div>
                )}
                {selectedReport.submittedAt && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Submitted On</h3>
                    <p className="text-gray-900">{formatDate(selectedReport.submittedAt)}</p>
                  </div>
                )}
                {selectedReport.reviewedAt && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Reviewed On</h3>
                    <p className="text-gray-900">{formatDate(selectedReport.reviewedAt)}</p>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-700">{selectedReport.description}</p>
              </div>

              {/* Content */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Report Content</h3>
                <div className="bg-gray-50 rounded-xl p-6">
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedReport.content || 'No content available'}</p>
                </div>
              </div>

              {/* Metrics */}
              {selectedReport.metrics && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Metrics</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(selectedReport.metrics).map(([key, value]) => (
                      <div key={key} className="bg-white border border-gray-200 rounded-xl p-4">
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

              {/* Actions */}
              <div className="flex gap-4 pt-6 border-t">
                {selectedReport.status === 'draft' && (
                  <button
                    onClick={() => {
                      handleSubmitReport(selectedReport._id || selectedReport.id);
                      setShowViewModal(false);
                    }}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition"
                  >
                    Submit Report
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowViewModal(false);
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

export default Reports;