import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchTasks, 
  updateTask, 
  deleteTask, 
  updateTaskStatus,
  createTask  // ADD THIS IMPORT
} from '../../store/slices/taskSlice';
import { 
  Plus, Filter, Search, Calendar, Clock, AlertCircle, 
  CheckCircle, MoreVertical, Edit, Trash2, Eye, XCircle,
  Download, Upload, Users, Target, FileText, ArrowUpDown
} from 'lucide-react';
import { format, parseISO, isPast, isToday } from 'date-fns';
import toast from 'react-hot-toast';
import taskAPI from '../../../api/task.api';

const Tasks = () => {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [isCreating, setIsCreating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    estimatedHours: '',
    project: '',
    tags: '',
  });
  const [projects, setProjects] = useState([]);
  
  const dispatch = useDispatch();
  const taskState = useSelector((state) => state.task);
  const { user } = useSelector((state) => state.auth);
  
  // Safe destructuring with defaults
  const { tasks = [], isLoading = false, error = null } = taskState || {};

  useEffect(() => {
    loadTasks();
    fetchProjects();
  }, [filter]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const loadTasks = () => {
    const params = {};
    if (filter !== 'all') params.status = filter;
    if (search) params.search = search;
    
    dispatch(fetchTasks(params));
  };

  const fetchProjects = async () => {
    try {
      // Use projectAPI if available, otherwise fetch from taskAPI
      const response = await taskAPI.getProjects?.();
      if (response?.data) {
        setProjects(response.data.data || response.data);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      // Set default projects for demo
      setProjects([
        { _id: '1', name: 'Project Alpha' },
        { _id: '2', name: 'Project Beta' },
        { _id: '3', name: 'Project Gamma' },
      ]);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    // Debounce search
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
      loadTasks();
    }, 500);
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await dispatch(updateTaskStatus({ id: taskId, status: newStatus })).unwrap();
      toast.success('Task status updated successfully');
    } catch (error) {
      toast.error(error || 'Failed to update task status');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await dispatch(deleteTask(taskId)).unwrap();
      toast.success('Task deleted successfully');
    } catch (error) {
      toast.error(error || 'Failed to delete task');
    }
  };

const handleCreateTask = async () => {
  console.log('Create Task button clicked'); // Debug log
  
  if (!newTask.title.trim() || !newTask.description.trim()) {
    toast.error('Title and description are required');
    return;
  }

  setIsSubmitting(true);
  try {
    const taskData = {
      ...newTask,
      assignedTo: user?.employeeId || user?._id,
      assignedBy: user?.employeeId || user?._id,
      estimatedHours: newTask.estimatedHours ? parseInt(newTask.estimatedHours) : 0,
      tags: newTask.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
    };

    console.log('Creating task with data:', taskData); // Debug log

    const result = await dispatch(createTask(taskData));
    
    console.log('Create task result:', result); // Debug log
    
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Task created successfully');
      setIsCreating(false);
      setNewTask({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        estimatedHours: '',
        project: '',
        tags: '',
      });
      loadTasks();
    } else {
      toast.error(result.payload || 'Failed to create task');
    }
  } catch (error) {
    console.error('Create task error:', error); // Debug log
    toast.error(error.message || 'Failed to create task');
  } finally {
    setIsSubmitting(false);
  }
};

  const getStatusColor = (status, dueDate) => {
    const due = dueDate ? parseISO(dueDate) : null;
    
    if (status === 'completed') return 'bg-green-100 text-green-800 border-green-200';
    if (status === 'in-progress') return 'bg-blue-100 text-blue-800 border-blue-200';
    if (status === 'overdue' || (due && isPast(due) && status !== 'completed')) {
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

  const getDueDateColor = (dueDate) => {
    if (!dueDate) return 'text-gray-600';
    const due = parseISO(dueDate);
    if (isPast(due) && !isToday(due)) return 'text-red-600';
    if (isToday(due)) return 'text-yellow-600';
    return 'text-green-600';
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = 
      task.title?.toLowerCase().includes(search.toLowerCase()) ||
      task.description?.toLowerCase().includes(search.toLowerCase()) ||
      (task.project?.name?.toLowerCase() || '').includes(search.toLowerCase());
    return matchesSearch;
  });

  const statusCounts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    'in-progress': tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    overdue: tasks.filter(t => t.status === 'overdue' || 
      (t.dueDate && isPast(parseISO(t.dueDate)) && t.status !== 'completed')).length,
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
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">My Tasks</h1>
              <p className="text-gray-600">Manage and track your assigned tasks</p>
            </div>
            <button
              onClick={() => setIsCreating(true)}
              className="mt-4 md:mt-0 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 px-6 rounded-xl font-semibold flex items-center shadow-lg hover:shadow-xl transition-all"
            >
              <Plus className="h-5 w-5 mr-2" />
              New Task
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-6">
            {Object.entries(statusCounts).map(([status, count]) => (
              <div
                key={status}
                onClick={() => setFilter(status === 'all' ? 'all' : status)}
                className={`bg-white rounded-xl p-4 cursor-pointer transition-all border-2 ${
                  filter === status 
                    ? 'border-blue-500 shadow-lg' 
                    : 'border-gray-100 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 capitalize">{status}</p>
                    <p className="text-xl md:text-2xl font-bold text-gray-900">{count}</p>
                  </div>
                  {getStatusIcon(status)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl p-4 md:p-6 mb-6 shadow-lg">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search tasks by title, description, or project..."
                  value={search}
                  onChange={handleSearch}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-3 rounded-xl font-medium transition ${
                  viewMode === 'list' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                List View
              </button>
              <button
                onClick={() => setViewMode('board')}
                className={`px-4 py-3 rounded-xl font-medium transition ${
                  viewMode === 'board' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Board View
              </button>
            </div>
          </div>
        </div>

        {/* Tasks Content */}
        {viewMode === 'list' ? (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Task</th>
                    <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Project</th>
                    <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Priority</th>
                    <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Due Date</th>
                    <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                    <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredTasks.length > 0 ? filteredTasks.map((task) => {
                    const dueDate = task.dueDate ? parseISO(task.dueDate) : null;
                    const isOverdue = dueDate && isPast(dueDate) && !isToday(dueDate) && task.status !== 'completed';
                    
                    return (
                      <tr key={task._id || task.id} className="hover:bg-gray-50 transition">
                        <td className="px-4 md:px-6 py-4">
                          <div>
                            <p className="font-medium text-gray-900">{task.title}</p>
                            <p className="text-sm text-gray-600 truncate max-w-xs">{task.description}</p>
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
                          <div className={`flex items-center ${getDueDateColor(task.dueDate)}`}>
                            <Calendar className="h-4 w-4 mr-2" />
                            {task.dueDate ? format(parseISO(task.dueDate), 'MMM dd, yyyy') : 'No due date'}
                            {isOverdue && <span className="ml-2 text-xs">(Overdue)</span>}
                          </div>
                        </td>
                        <td className="px-4 md:px-6 py-4">
                          <select
                            value={task.status}
                            onChange={(e) => handleStatusChange(task._id || task.id, e.target.value)}
                            className={`px-3 py-1 rounded-full text-sm border-0 font-medium ${getStatusColor(task.status, task.dueDate)} cursor-pointer`}
                          >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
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
                              onClick={() => handleDeleteTask(task._id || task.id)}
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
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                          <AlertCircle className="h-8 w-8 text-gray-400" />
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
        ) : (
          // Board View
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
            {['pending', 'in-progress', 'completed', 'overdue'].map((status) => (
              <div key={status} className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-2 ${
                      status === 'pending' ? 'bg-yellow-500' :
                      status === 'in-progress' ? 'bg-blue-500' :
                      status === 'completed' ? 'bg-green-500' :
                      'bg-red-500'
                    }`} />
                    <h3 className="font-semibold text-gray-900 capitalize">{status}</h3>
                  </div>
                  <span className="bg-white px-2 py-1 rounded-full text-sm font-medium">
                    {tasks.filter(t => 
                      status === 'overdue' 
                        ? (t.dueDate && isPast(parseISO(t.dueDate)) && t.status !== 'completed')
                        : t.status === status
                    ).length}
                  </span>
                </div>
                
                <div className="space-y-4">
                  {tasks
                    .filter(task => 
                      status === 'overdue'
                        ? (task.dueDate && isPast(parseISO(task.dueDate)) && task.status !== 'completed')
                        : task.status === status
                    )
                    .map(task => (
                      <div
                        key={task._id || task.id}
                        className="bg-white rounded-xl p-4 shadow border hover:shadow-md transition"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-medium text-gray-900">{task.title}</h4>
                          <button className="text-gray-400 hover:text-gray-600">
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{task.description}</p>
                        
                        <div className="flex items-center justify-between text-sm">
                          <span className={`px-2 py-1 rounded ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                          <span className={`text-gray-500 ${getDueDateColor(task.dueDate)}`}>
                            {task.dueDate ? format(parseISO(task.dueDate), 'MMM dd') : 'No date'}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Create New Task</h2>
                <p className="text-gray-600">Fill in the details to create a new task</p>
              </div>
              <button
                onClick={() => setIsCreating(false)}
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter task description"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 8"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project (Optional)
                  </label>
                  <select
                    value={newTask.project}
                    onChange={(e) => setNewTask({ ...newTask, project: e.target.value })}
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
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={newTask.tags}
                  onChange={(e) => setNewTask({ ...newTask, tags: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., urgent, frontend, bug"
                />
              </div>

              <div className="flex gap-4 pt-6 border-t">
                <button
                  onClick={handleCreateTask}
                  disabled={isSubmitting || !newTask.title.trim() || !newTask.description.trim()}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    'Create Task'
                  )}
                </button>
                <button
                  onClick={() => setIsCreating(false)}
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
                  <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(selectedTask.status, selectedTask.dueDate)}`}>
                    {selectedTask.status}
                  </span>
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
                <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700">{selectedTask.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Due Date</h3>
                  <div className={`flex items-center ${getDueDateColor(selectedTask.dueDate)}`}>
                    <Calendar className="h-4 w-4 mr-2" />
                    {selectedTask.dueDate ? format(parseISO(selectedTask.dueDate), 'MMMM dd, yyyy') : 'No due date'}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Project</h3>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                    {selectedTask.project?.name || 'General'}
                  </span>
                </div>
                
                {selectedTask.estimatedHours && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Estimated Hours</h3>
                    <p className="text-gray-700">{selectedTask.estimatedHours} hours</p>
                  </div>
                )}
                
                {selectedTask.actualHours && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Actual Hours</h3>
                    <p className="text-gray-700">{selectedTask.actualHours} hours</p>
                  </div>
                )}
              </div>

              {selectedTask.tags && selectedTask.tags.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTask.tags.map((tag, index) => (
                      <span key={index} className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedTask.assignedBy && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Assigned By</h3>
                  <div className="flex items-center">
                    <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white mr-3">
                      {selectedTask.assignedBy.name?.charAt(0) || 'A'}
                    </div>
                    <div>
                      <p className="font-medium">{selectedTask.assignedBy.name || 'Admin'}</p>
                      <p className="text-sm text-gray-600">{selectedTask.assignedBy.email || 'admin@example.com'}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-6 border-t">
                <button
                  onClick={() => {
                    const newStatus = selectedTask.status === 'completed' ? 'in-progress' : 'completed';
                    handleStatusChange(selectedTask._id || selectedTask.id, newStatus);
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

export default Tasks;