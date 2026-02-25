import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Calendar, Clock, CheckCircle, XCircle, AlertCircle, Users,
  Download, Filter, Search, Eye, MoreVertical, TrendingUp,
  MapPin, User, BarChart, RefreshCw, Mail, Phone
} from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth, isToday } from 'date-fns';
import toast from 'react-hot-toast';
import { fetchAttendance } from '../../store/slices/adminSlice';

const AttendanceManagement = () => {
  const dispatch = useDispatch();
  const { data: attendanceData, stats: apiStats, loading, error } = useSelector((state) => state.admin.attendance);
  const { data: employees } = useSelector((state) => state.admin.employees);
  
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
  });
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [stats, setStats] = useState({
    totalPresent: 0,
    totalAbsent: 0,
    totalLate: 0,
    attendanceRate: 0,
    averageHours: 0,
  });
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    loadAttendanceData();
    loadEmployees();
  }, [dateRange]);

  useEffect(() => {
    filterData();
    if (apiStats) {
      setStats(apiStats);
    } else {
      calculateStats();
    }
  }, [attendanceData, search, departmentFilter, statusFilter, apiStats]);

  useEffect(() => {
    if (employees.length > 0) {
      const uniqueDepartments = [...new Set(employees.map(emp => emp.department))];
      setDepartments(uniqueDepartments.filter(dept => dept));
    }
  }, [employees]);

  const loadAttendanceData = () => {
    dispatch(fetchAttendance(dateRange));
  };

  const loadEmployees = () => {
    // Fetch employees if not already loaded
    // You might want to create a separate useEffect for this
  };

  const filterData = () => {
    let filtered = attendanceData;

    // Search filter
    if (search) {
      filtered = filtered.filter(record =>
        record.employee?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        record.employee?.employeeId?.toLowerCase().includes(search.toLowerCase()) ||
        record.employee?.department?.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Department filter
    if (departmentFilter !== 'all') {
      filtered = filtered.filter(record => record.employee?.department === departmentFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(record => record.status === statusFilter);
    }

    setFilteredData(filtered);
  };

  const calculateStats = () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const todayData = attendanceData.filter(record => 
      format(parseISO(record.date), 'yyyy-MM-dd') === today
    );
    
    const present = todayData.filter(record => record.status === 'present').length;
    const absent = todayData.filter(record => record.status === 'absent').length;
    const late = todayData.filter(record => record.isLate).length;
    const totalEmployees = employees.length;
    const attendanceRate = totalEmployees > 0 ? (present / totalEmployees * 100).toFixed(1) : 0;
    
    const totalHours = todayData.reduce((sum, record) => sum + (record.workingHours || 0), 0);
    const averageHours = todayData.length > 0 ? (totalHours / todayData.length).toFixed(1) : 0;

    setStats({
      totalPresent: present,
      totalAbsent: absent,
      totalLate: late,
      attendanceRate,
      averageHours,
    });
  };

  const handleDateChange = (type, value) => {
    setDateRange(prev => ({
      ...prev,
      [type]: value
    }));
  };

  const handleExport = () => {
    toast.success('Export functionality will be implemented');
  };

  const handleRefresh = () => {
    loadAttendanceData();
    toast.success('Data refreshed');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'bg-green-100 text-green-800 border-green-200';
      case 'absent': return 'bg-red-100 text-red-800 border-red-200';
      case 'late': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'half-day': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present': return <CheckCircle className="h-4 w-4" />;
      case 'absent': return <XCircle className="h-4 w-4" />;
      case 'late': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const generateMockAttendanceData = () => {
    return [
      {
        _id: '1',
        date: new Date().toISOString(),
        employee: {
          _id: 'e1',
          fullName: 'John Doe',
          employeeId: 'EMP001',
          department: 'Engineering',
          email: 'john@example.com',
          phone: '123-456-7890',
        },
        checkIn: {
          time: new Date().setHours(9, 15, 0),
          location: { type: 'Point', coordinates: [-73.935242, 40.730610] },
          device: 'Chrome on Windows',
        },
        checkOut: {
          time: new Date().setHours(17, 30, 0),
          location: { type: 'Point', coordinates: [-73.935242, 40.730610] },
          device: 'Chrome on Windows',
        },
        status: 'present',
        isLate: false,
        workingHours: 8.25,
      },
      {
        _id: '2',
        date: new Date().toISOString(),
        employee: {
          _id: 'e2',
          fullName: 'Jane Smith',
          employeeId: 'EMP002',
          department: 'Marketing',
          email: 'jane@example.com',
          phone: '123-456-7891',
        },
        checkIn: {
          time: new Date().setHours(9, 45, 0),
          location: { type: 'Point', coordinates: [-73.935242, 40.730610] },
          device: 'Safari on Mac',
        },
        checkOut: {
          time: new Date().setHours(18, 0, 0),
          location: { type: 'Point', coordinates: [-73.935242, 40.730610] },
          device: 'Safari on Mac',
        },
        status: 'late',
        isLate: true,
        workingHours: 8.25,
      },
    ];
  };

  const generateMockEmployees = () => {
    return [
      { _id: 'e1', fullName: 'John Doe', employeeId: 'EMP001', department: 'Engineering' },
      { _id: 'e2', fullName: 'Jane Smith', employeeId: 'EMP002', department: 'Marketing' },
      { _id: 'e3', fullName: 'Bob Johnson', employeeId: 'EMP003', department: 'Sales' },
      { _id: 'e4', fullName: 'Alice Brown', employeeId: 'EMP004', department: 'HR' },
    ];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    toast.error(error);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Attendance Management</h1>
              <p className="text-gray-600">Monitor and manage employee attendance</p>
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
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow border border-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Present Today</p>
                  <p className="text-xl md:text-2xl font-bold text-green-600">{stats.totalPresent}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-red-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Absent Today</p>
                  <p className="text-xl md:text-2xl font-bold text-red-600">{stats.totalAbsent}</p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-yellow-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Late Arrivals</p>
                  <p className="text-xl md:text-2xl font-bold text-yellow-600">{stats.totalLate}</p>
                </div>
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Attendance Rate</p>
                  <p className="text-xl md:text-2xl font-bold text-blue-600">{stats.attendanceRate}%</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Avg Hours/Day</p>
                  <p className="text-xl md:text-2xl font-bold text-purple-600">{stats.averageHours}</p>
                </div>
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Clock className="h-5 w-5 text-purple-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 md:p-6 mb-6 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => handleDateChange('startDate', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => handleDateChange('endDate', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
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
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
                <option value="half-day">Half Day</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by employee name, ID, or department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Attendance Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Employee</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Date</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Check In</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Check Out</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Working Hours</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredData.length > 0 ? filteredData.map((record) => (
                  <tr key={record._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{record.employee?.fullName}</p>
                          <p className="text-sm text-gray-600">{record.employee?.employeeId} • {record.employee?.department}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">{format(parseISO(record.date), 'MMM dd, yyyy')}</p>
                        <p className="text-gray-600">{format(parseISO(record.date), 'EEEE')}</p>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">
                          {record.checkIn?.time ? format(parseISO(record.checkIn.time), 'hh:mm a') : '--:--'}
                        </p>
                        {record.isLate && (
                          <p className="text-yellow-600 text-xs">Late</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">
                          {record.checkOut?.time ? format(parseISO(record.checkOut.time), 'hh:mm a') : '--:--'}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm">
                        <p className="font-medium text-gray-900">{record.workingHours?.toFixed(2)} hrs</p>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className={`flex items-center px-3 py-1 rounded-full text-sm ${getStatusColor(record.status)}`}>
                        {getStatusIcon(record.status)}
                        <span className="ml-2 capitalize">{record.status}</span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedRecord(record)}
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
                          <MoreVertical className="h-4 w-4 text-blue-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Calendar className="h-8 w-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance records found</h3>
                      <p className="text-gray-600">Try adjusting your filters or date range.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Attendance Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Attendance Details</h2>
                <p className="text-gray-600">{format(parseISO(selectedRecord.date), 'MMMM dd, yyyy')}</p>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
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
                    <h3 className="text-xl font-bold text-gray-900">{selectedRecord.employee?.fullName}</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {selectedRecord.employee?.employeeId}
                      </span>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        {selectedRecord.employee?.department}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="flex items-center text-gray-700">
                    <Mail className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-sm">{selectedRecord.employee?.email}</span>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <Phone className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-sm">{selectedRecord.employee?.phone}</span>
                  </div>
                </div>
              </div>

              {/* Attendance Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
                  <h3 className="font-semibold text-gray-900 mb-4">Check In Details</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Time:</span>
                      <span className="font-medium">
                        {selectedRecord.checkIn?.time ? format(parseISO(selectedRecord.checkIn.time), 'hh:mm a') : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Device:</span>
                      <span className="font-medium">{selectedRecord.checkIn?.device || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Location:</span>
                      <span className="font-medium flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {selectedRecord.checkIn?.location ? 'Captured' : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                  <h3 className="font-semibold text-gray-900 mb-4">Check Out Details</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Time:</span>
                      <span className="font-medium">
                        {selectedRecord.checkOut?.time ? format(parseISO(selectedRecord.checkOut.time), 'hh:mm a') : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Device:</span>
                      <span className="font-medium">{selectedRecord.checkOut?.device || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Location:</span>
                      <span className="font-medium flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {selectedRecord.checkOut?.location ? 'Captured' : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
                <h3 className="font-semibold text-gray-900 mb-4">Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Status</p>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm mt-2 ${getStatusColor(selectedRecord.status)}`}>
                      {getStatusIcon(selectedRecord.status)}
                      <span className="ml-2 capitalize">{selectedRecord.status}</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Working Hours</p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">{selectedRecord.workingHours?.toFixed(2)} hrs</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Late Arrival</p>
                    <p className={`text-2xl font-bold mt-2 ${selectedRecord.isLate ? 'text-yellow-600' : 'text-green-600'}`}>
                      {selectedRecord.isLate ? 'Yes' : 'No'}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Overtime</p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">
                      {selectedRecord.workingHours > 8 ? `${(selectedRecord.workingHours - 8).toFixed(2)} hrs` : 'No'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t">
                <button
                  onClick={() => {
                    toast.success('Marked as reviewed');
                    setSelectedRecord(null);
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition"
                >
                  Mark as Reviewed
                </button>
                <button
                  onClick={() => setSelectedRecord(null)}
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

export default AttendanceManagement;