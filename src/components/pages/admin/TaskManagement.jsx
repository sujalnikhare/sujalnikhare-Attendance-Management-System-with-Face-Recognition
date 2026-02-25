import React, { useState, useEffect } from 'react';
import {
  Target, Filter, Search, Calendar, Clock, AlertCircle,
  CheckCircle, Users, Edit, Trash2, Eye, Plus, RefreshCw,
  Download, TrendingUp, BarChart, MoreVertical, XCircle
} from 'lucide-react';
import { format, parseISO, isPast, isToday } from 'date-fns';
import toast from 'react-hot-toast';
import admin_taskAPI from '../../../api/admin.task.api';

const TaskManagement = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignedTo: '',
    project: '',
    priority: 'medium',
    dueDate: '',
    estimatedHours: '',
    tags: '',
  });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
    avgCompletion: 0,
  });

  useEffect(() => {
    fetchTasks();
    fetchEmployees();
    fetchProjects();
    fetchStats();
  }, []);

  useEffect(() => {
    filterTasks();
  }, [tasks, search, statusFilter, priorityFilter, projectFilter]);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const response = await admin_taskAPI.getAllTasks();
      setTasks(response.data.data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to load tasks');
      setTasks(generateMockTasks());
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await admin_taskAPI.getEmployees?.();
      setEmployees(response?.data?.data || response?.data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
      setEmployees(generateMockEmployees());
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await admin_taskAPI.getProjects?.();
      setProjects(response?.data?.data || response?.data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setProjects(generateMockProjects());
    }
  };

  const fetchStats = async () => {
    try {
      const response = await admin_taskAPI.getTaskStats?.();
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
    const total = tasks.length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const inProgress = tasks.filter(t => t.status === 'in-progress').length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const overdue = tasks.filter(t => 
      t.dueDate && isPast(parseISO(t.dueDate)) && !isToday(parseISO(t.dueDate)) && t.status !== 'completed'
    ).length;
    
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const totalCompletion = completedTasks.reduce((sum, t) => sum + (t.completionRate || 0), 0);
    const avgCompletion = completedTasks.length > 0 ? (totalCompletion / completedTasks.length).toFixed(1) : 0;

    setStats({
      total,
      pending,
      inProgress,
      completed,
      overdue,
      avgCompletion,
    });
  };

  const filterTasks = () => {
    let filtered = tasks;

    if (search) {
      filtered = filtered.filter(task =>
        task.title?.toLowerCase().includes(search.toLowerCase()) ||
        task.description?.toLowerCase().includes(search.toLowerCase()) ||
        task.assignedTo?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        task.project?.name?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(task => task.status === statusFilter);
    }

    if (priorityFilter !== 'all') {
      filtered = filtered.filter(task => task.priority === priorityFilter);
    }

    if (projectFilter !== 'all') {
      filtered = filtered.filter(task => task.project?._id === projectFilter);
    }

    setFilteredTasks(filtered);
  };

  const handleCreateTask = async () => {
    if (!newTask.title.trim() || !newTask.description.trim()) {
      toast.error('Title and description are required');
      return;
    }

    try {
      const taskData = {
        ...newTask,
        estimatedHours: newTask.estimatedHours ? parseInt(newTask.estimatedHours) : 0,
        tags: newTask.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      };

      await   admin_taskAPI.createTask(taskData);
      toast.success('Task created successfully');
      setShowCreateModal(false);
      setNewTask({
        title: '',
        description: '',
        assignedTo: '',
        project: '',
        priority: 'medium',
        dueDate: '',
        estimatedHours: '',
        tags: '',
      });
      fetchTasks();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create task');
    }
  };

  const handleUpdateStatus = async (taskId, status) => {
    try {
      await admin_taskAPI.updateTaskStatus(taskId, { status });
      toast.success('Task status updated successfully');
      fetchTasks();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await admin_taskAPI.deleteTask(taskId);
      toast.success('Task deleted successfully');
      fetchTasks();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete task');
    }
  };

  const handleExport = () => {
    toast.success('Export functionality will be implemented');
  };

  const handleRefresh = () => {
    fetchTasks();
    fetchStats();
    toast.success('Data refreshed');
  };

  const getStatusColor = (status, dueDate) => {
    const due = dueDate ? parseISO(dueDate) : null;
    
    if (status === 'completed') return 'bg-green-100 text-green-800 border-green-200';
    if (status === 'in-progress') return 'bg-blue-100 text-blue-800 border-blue-200';
    if (status === 'overdue' || (due && isPast(due) && !isToday(due) && status !== 'completed')) {
      return 'bg-red-100 text-red-800 border-red-200';
    }
    if (status === 'pending') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in-progress': return <Clock className="h-4 w-4" />;
      case 'overdue': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const generateMockTasks = () => {
    return [
      {
        _id: '1',
        title: 'Design Homepage',
        description: 'Create new homepage design with modern UI',
        assignedTo: {
          _id: 'e1',
          fullName: 'John Doe',
          employeeId: 'EMP001',
          department: 'Design',
        },
        project: {
          _id: 'p1',
          name: 'Website Redesign',
        },
        status: 'in-progress',
        priority: 'high',
        dueDate: '2024-02-15',
        estimatedHours: 16,
        actualHours: 8,
        completionRate: 50,
        tags: ['design', 'ui', 'homepage'],
        createdAt: '2024-01-15',
        updatedAt: '2024-01-20',
      },
      {
        _id: '2',
        title: 'Fix Login Bug',
        description: 'Fix authentication issue on login page',
        assignedTo: {
          _id: 'e2',
          fullName: 'Jane Smith',
          employeeId: 'EMP002',
          department: 'Engineering',
        },
        project: {
          _id: 'p1',
          name: 'Website Redesign',
        },
        status: 'pending',
        priority: 'medium',
        dueDate: '2024-02-10',
        estimatedHours: 8,
        actualHours: 0,
        completionRate: 0,
        tags: ['bug', 'authentication', 'fix'],
        createdAt: '2024-01-18',
        updatedAt: '2024-01-18',
      },
    ];
  };

  const generateMockEmployees = () => {
    return [
      { _id: 'e1', fullName: 'John Doe', department: 'Design' },
      { _id: 'e2', fullName: 'Jane Smith', department: 'Engineering' },
      { _id: 'e3', fullName: 'Bob Johnson', department: 'Marketing' },
      { _id: 'e4', fullName: 'Alice Brown', department: 'HR' },
    ];
  };

  const generateMockProjects = () => {
    return [
      { _id: 'p1', name: 'Website Redesign' },
      { _id: 'p2', name: 'Mobile App Development' },
      { _id: 'p3', name: 'Marketing Campaign' },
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
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Task Management</h1>
              <p className="text-gray-600">Manage and assign tasks to employees</p>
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
                Export
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Task
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Tasks</p>
                  <p className="text-xl md:text-2xl font-bold text-blue-600">{stats.total}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Target className="h-5 w-5 text-blue-600" />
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

            <div className="bg-white rounded-xl p-4 shadow border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">In Progress</p>
                  <p className="text-xl md:text-2xl font-bold text-blue-600">{stats.inProgress}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Completed</p>
                  <p className="text-xl md:text-2xl font-bold text-green-600">{stats.completed}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-red-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Overdue</p>
                  <p className="text-xl md:text-2xl font-bold text-red-600">{stats.overdue}</p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Avg Completion</p>
                  <p className="text-xl md:text-2xl font-bold text-purple-600">{stats.avgCompletion}%</p>
                </div>
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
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
                  placeholder="Search tasks..."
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
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Project</label>
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Projects</option>
                {projects.map(project => (
                  <option key={project._id} value={project._id}>{project.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tasks Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Task</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Assigned To</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Project</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Priority</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Due Date</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Completion</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredTasks.length > 0 ? filteredTasks.map((task) => {
                  const isOverdue = task.dueDate && 
                    isPast(parseISO(task.dueDate)) && 
                    !isToday(parseISO(task.dueDate)) && 
                    task.status !== 'completed';
                  
                  return (
                    <tr key={task._id} className="hover:bg-gray-50 transition">
                      <td className="px-4 md:px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{task.title}</p>
                          <p className="text-sm text-gray-600 truncate max-w-xs">{task.description}</p>
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                            <Users className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{task.assignedTo?.fullName}</p>
                            <p className="text-sm text-gray-600">{task.assignedTo?.department}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                          {task.project?.name || 'General'}
                        </span>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-sm ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <div className={`flex items-center ${isOverdue ? 'text-red-600' : 'text-gray-700'}`}>
                          <Calendar className="h-4 w-4 mr-2" />
                          {task.dueDate ? format(parseISO(task.dueDate), 'MMM dd, yyyy') : 'No due date'}
                          {isOverdue && <span className="ml-2 text-xs">(Overdue)</span>}
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <select
                          value={task.status}
                          onChange={(e) => handleUpdateStatus(task._id, e.target.value)}
                          className={`px-3 py-1 rounded-full text-sm border-0 font-medium ${getStatusColor(task.status, task.dueDate)} cursor-pointer`}
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                            <div
                              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${task.completionRate || 0}%` }}
                            />
                          </div>
                          <span className="text-sm">{task.completionRate || 0}%</span>
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setSelectedTask(task)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4 text-gray-600" />
                          </button>
                          <button
                            onClick={() => toast.success('Edit functionality coming soon')}
                            className="p-2 hover:bg-blue-100 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4 text-blue-600" />
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task._id)}
                            className="p-2 hover:bg-red-100 rounded-lg transition"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Target className="h-8 w-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
                      <p className="text-gray-600">Try adjusting your filters or create a new task.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Create New Task</h2>
                <p className="text-gray-600">Assign a new task to an employee</p>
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
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter task title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe the task..."
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Assign To *
                  </label>
                  <select
                    value={newTask.assignedTo}
                    onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Employee</option>
                    {employees.map(employee => (
                      <option key={employee._id} value={employee._id}>
                        {employee.fullName} ({employee.department})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project
                  </label>
                  <select
                    value={newTask.project}
                    onChange={(e) => setNewTask({ ...newTask, project: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Project (Optional)</option>
                    {projects.map(project => (
                      <option key={project._id} value={project._id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estimated Hours
                  </label>
                  <input
                    type="number"
                    value={newTask.estimatedHours}
                    onChange={(e) => setNewTask({ ...newTask, estimatedHours: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 8"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={newTask.tags}
                    onChange={(e) => setNewTask({ ...newTask, tags: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., urgent, frontend, bug"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t">
                <button
                  onClick={handleCreateTask}
                  disabled={!newTask.title.trim() || !newTask.description.trim() || !newTask.assignedTo}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition disabled:opacity-50"
                >
                  Create Task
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

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedTask.title}</h2>
                <div className="flex items-center space-x-4">
                  <div className={`flex items-center px-3 py-1 rounded-full text-sm ${getStatusColor(selectedTask.status, selectedTask.dueDate)}`}>
                    {getStatusIcon(selectedTask.status)}
                    <span className="ml-2 capitalize">{selectedTask.status}</span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm ${getPriorityColor(selectedTask.priority)}`}>
                    {selectedTask.priority} Priority
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <XCircle className="h-6 w-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Description</h3>
                <div className="bg-gray-50 rounded-xl p-6">
                  <p className="text-gray-700">{selectedTask.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Assigned To</h3>
                  <div className="flex items-center p-4 bg-blue-50 rounded-xl">
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{selectedTask.assignedTo?.fullName}</p>
                      <p className="text-sm text-gray-600">{selectedTask.assignedTo?.department}</p>
                      <p className="text-sm text-gray-600">{selectedTask.assignedTo?.employeeId}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Project</h3>
                  <div className="p-4 bg-green-50 rounded-xl">
                    <p className="font-bold text-gray-900">{selectedTask.project?.name || 'General'}</p>
                    <p className="text-sm text-gray-600">
                      {selectedTask.project ? 'Project Task' : 'Standalone Task'}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Due Date</h3>
                  <div className={`flex items-center p-4 ${
                    selectedTask.dueDate && isPast(parseISO(selectedTask.dueDate)) && selectedTask.status !== 'completed'
                      ? 'bg-red-50 text-red-700' 
                      : 'bg-gray-50 text-gray-700'
                  } rounded-xl`}>
                    <Calendar className="h-6 w-6 mr-3" />
                    <div>
                      <p className="font-bold">
                        {selectedTask.dueDate ? format(parseISO(selectedTask.dueDate), 'MMMM dd, yyyy') : 'No due date'}
                      </p>
                      {selectedTask.dueDate && isPast(parseISO(selectedTask.dueDate)) && selectedTask.status !== 'completed' && (
                        <p className="text-sm">Overdue</p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Time Tracking</h3>
                  <div className="p-4 bg-purple-50 rounded-xl">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600">Estimated:</span>
                      <span className="font-bold">{selectedTask.estimatedHours || 0} hours</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Actual:</span>
                      <span className="font-bold">{selectedTask.actualHours || 0} hours</span>
                    </div>
                  </div>
                </div>
              </div>

              {selectedTask.tags && selectedTask.tags.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTask.tags.map((tag, index) => (
                      <span key={index} className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-6 border-t">
                <button
                  onClick={() => {
                    const newStatus = selectedTask.status === 'completed' ? 'in-progress' : 'completed';
                    handleUpdateStatus(selectedTask._id, newStatus);
                    setSelectedTask({ ...selectedTask, status: newStatus });
                  }}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition"
                >
                  {selectedTask.status === 'completed' ? 'Mark In Progress' : 'Mark Complete'}
                </button>
                <button
                  onClick={() => setSelectedTask(null)}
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

export default TaskManagement;