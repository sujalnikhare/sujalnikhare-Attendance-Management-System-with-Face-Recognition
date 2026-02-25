import React, { useState, useEffect } from 'react';
import {
  DollarSign, TrendingUp, Users, Building, Calendar, 
  Download, Filter, Search, Eye, Edit, Trash2, RefreshCw,
  CheckCircle, XCircle, AlertCircle, CreditCard, MoreVertical,
  Plus, Minus // ADDED MISSING IMPORTS
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import admin_salaryAPI from '../../../api/admin.salary.api'; // FIXED IMPORT

const SalaryManagement = () => {
  const [salaries, setSalaries] = useState([]);
  const [filteredSalaries, setFilteredSalaries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState(format(new Date(), 'yyyy-MM'));
  const [selectedSalary, setSelectedSalary] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [stats, setStats] = useState({
    totalAmount: 0,
    employees: 0,
    departments: 0,
    avgSalary: 0,
    thisMonth: 0,
  });
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetchSalaries();
    fetchDepartments();
    fetchStats();
  }, [monthFilter]);

  useEffect(() => {
    filterSalaries();
  }, [salaries, search, departmentFilter]);

  const fetchSalaries = async () => {
    setIsLoading(true);
    try {
      const response = await admin_salaryAPI.getAllSalaries({ month: monthFilter });
      setSalaries(response.data.data || []);
    } catch (error) {
      console.error('Error fetching salaries:', error);
      toast.error('Failed to load salary data');
      setSalaries(generateMockSalaries());
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await admin_salaryAPI.getDepartments?.();
      if (response?.data) {
        setDepartments(response.data.data || response.data);
      } else {
        setDepartments(['Engineering', 'HR', 'Marketing', 'Sales', 'Finance']);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
      setDepartments(['Engineering', 'HR', 'Marketing', 'Sales', 'Finance']);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await admin_salaryAPI.getSalaryStats?.({ month: monthFilter });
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
    const totalAmount = salaries.reduce((sum, s) => sum + (s.netSalary || 0), 0);
    const employees = salaries.length;
    const departments = new Set(salaries.map(s => s.employee?.department)).size;
    const avgSalary = employees > 0 ? totalAmount / employees : 0;
    const thisMonth = salaries.filter(s => s.month === monthFilter).length;

    setStats({
      totalAmount,
      employees,
      departments,
      avgSalary: avgSalary.toFixed(2),
      thisMonth,
    });
  };

  const filterSalaries = () => {
    let filtered = salaries;

    if (search) {
      filtered = filtered.filter(salary =>
        salary.employee?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        salary.employee?.employeeId?.toLowerCase().includes(search.toLowerCase()) ||
        salary.employee?.position?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (departmentFilter !== 'all') {
      filtered = filtered.filter(salary => salary.employee?.department === departmentFilter);
    }

    setFilteredSalaries(filtered);
  };

  const handleUpdateSalary = async () => {
    if (!selectedSalary) return;

    try {
      await admin_salaryAPI.updateSalary(selectedSalary._id, selectedSalary);
      toast.success('Salary updated successfully');
      setShowEditModal(false);
      fetchSalaries();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update salary');
    }
  };

  const handleDeleteSalary = async (salaryId) => {
    if (!window.confirm('Are you sure you want to delete this salary record?')) return;

    try {
      await admin_salaryAPI.deleteSalary(salaryId);
      toast.success('Salary record deleted successfully');
      fetchSalaries();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete salary');
    }
  };

  const handleExport = () => {
    toast.success('Export functionality will be implemented');
  };

  const handleRefresh = () => {
    fetchSalaries();
    fetchStats();
    toast.success('Data refreshed');
  };

  const getDepartmentColor = (department) => {
    const colors = {
      'Engineering': 'bg-blue-100 text-blue-800',
      'HR': 'bg-green-100 text-green-800',
      'Marketing': 'bg-purple-100 text-purple-800',
      'Sales': 'bg-yellow-100 text-yellow-800',
      'Finance': 'bg-red-100 text-red-800',
    };
    return colors[department] || 'bg-gray-100 text-gray-800';
  };

  const generateMockSalaries = () => {
    return [
      {
        _id: '1',
        employee: {
          _id: 'e1',
          fullName: 'John Doe',
          employeeId: 'EMP001',
          department: 'Engineering',
          position: 'Senior Developer',
          joinDate: '2023-01-15',
        },
        month: '2024-01',
        basicSalary: 7000,
        allowances: 1000,
        deductions: 500,
        netSalary: 7500,
        status: 'active',
        bankAccount: '****1234',
        lastUpdated: '2024-01-31',
      },
      {
        _id: '2',
        employee: {
          _id: 'e2',
          fullName: 'Jane Smith',
          employeeId: 'EMP002',
          department: 'Marketing',
          position: 'Marketing Manager',
          joinDate: '2022-06-20',
        },
        month: '2024-01',
        basicSalary: 6000,
        allowances: 800,
        deductions: 300,
        netSalary: 6500,
        status: 'active',
        bankAccount: '****5678',
        lastUpdated: '2024-01-31',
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-yellow-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Salary Management</h1>
              <p className="text-gray-600">Manage employee salaries and compensation</p>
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
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                  <p className="text-xl md:text-2xl font-bold text-blue-600">
                    ${stats.totalAmount?.toLocaleString() || '0'}
                  </p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Employees</p>
                  <p className="text-xl md:text-2xl font-bold text-green-600">{stats.employees}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <Users className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Departments</p>
                  <p className="text-xl md:text-2xl font-bold text-purple-600">{stats.departments}</p>
                </div>
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Building className="h-5 w-5 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-yellow-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Avg Salary</p>
                  <p className="text-xl md:text-2xl font-bold text-yellow-600">
                    ${stats.avgSalary?.toLocaleString() || '0'}
                  </p>
                </div>
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-red-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">This Month</p>
                  <p className="text-xl md:text-2xl font-bold text-red-600">{stats.thisMonth}</p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-red-600" />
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
                  placeholder="Search by employee name or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Month</label>
              <input
                type="month"
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                onChange={(e) => {
                  const value = e.target.value;
                  const sorted = [...filteredSalaries].sort((a, b) => {
                    if (value === 'salary-high') return b.netSalary - a.netSalary;
                    if (value === 'salary-low') return a.netSalary - b.netSalary;
                    if (value === 'name') return a.employee?.fullName?.localeCompare(b.employee?.fullName);
                    return 0;
                  });
                  setFilteredSalaries(sorted);
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Sort by...</option>
                <option value="name">Name (A-Z)</option>
                <option value="salary-high">Salary (High to Low)</option>
                <option value="salary-low">Salary (Low to High)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Salaries Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Employee</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Department</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Position</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Basic Salary</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Allowances</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Deductions</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Net Salary</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredSalaries.length > 0 ? filteredSalaries.map((salary) => (
                  <tr key={salary._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                          <Users className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{salary.employee?.fullName}</p>
                          <p className="text-sm text-gray-600">{salary.employee?.employeeId}</p>
                          <p className="text-xs text-gray-500">
                            Joined: {format(parseISO(salary.employee?.joinDate), 'MMM yyyy')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${getDepartmentColor(salary.employee?.department)}`}>
                        {salary.employee?.department}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="text-gray-900">{salary.employee?.position}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="font-medium">${salary.basicSalary?.toLocaleString() || '0'}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="text-green-600">+${salary.allowances?.toLocaleString() || '0'}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="text-red-600">-${salary.deductions?.toLocaleString() || '0'}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="font-bold text-lg">${salary.netSalary?.toLocaleString() || '0'}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedSalary(salary)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedSalary(salary);
                            setShowEditModal(true);
                          }}
                          className="p-2 hover:bg-blue-100 rounded-lg transition"
                          title="Edit Salary"
                        >
                          <Edit className="h-4 w-4 text-blue-600" />
                        </button>
                        <button
                          onClick={() => handleDeleteSalary(salary._id)}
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
                        <DollarSign className="h-8 w-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No salary records found</h3>
                      <p className="text-gray-600">Try adjusting your filters or month selection.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Salary Detail Modal */}
      {selectedSalary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Salary Details</h2>
                <p className="text-gray-600">{selectedSalary.month} • {selectedSalary.employee?.fullName}</p>
              </div>
              <button
                onClick={() => setSelectedSalary(null)}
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
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedSalary.employee?.fullName}</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {selectedSalary.employee?.employeeId}
                      </span>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        {selectedSalary.employee?.department}
                      </span>
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                        {selectedSalary.employee?.position}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="flex items-center text-gray-700">
                    <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-sm">
                      Joined: {format(parseISO(selectedSalary.employee?.joinDate), 'MMM dd, yyyy')}
                    </span>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <CreditCard className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-sm">Account: {selectedSalary.bankAccount}</span>
                  </div>
                </div>
              </div>

              {/* Salary Breakdown */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                <h3 className="font-semibold text-gray-900 mb-4">Salary Breakdown</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Basic Salary</span>
                    <span className="font-bold">${selectedSalary.basicSalary?.toLocaleString() || '0'}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center text-green-600">
                      <Plus className="h-4 w-4 mr-2" />
                      <span>Allowances</span>
                    </div>
                    <span className="font-bold text-green-600">+${selectedSalary.allowances?.toLocaleString() || '0'}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center text-red-600">
                      <Minus className="h-4 w-4 mr-2" />
                      <span>Deductions</span>
                    </div>
                    <span className="font-bold text-red-600">-${selectedSalary.deductions?.toLocaleString() || '0'}</span>
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-900">Net Salary</span>
                      <span className="text-2xl font-bold text-gray-900">
                        ${selectedSalary.netSalary?.toLocaleString() || '0'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
                <h3 className="font-semibold text-gray-900 mb-4">Status Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Status</p>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm mt-2 ${
                      selectedSalary.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedSalary.status === 'active' ? 
                        <CheckCircle className="h-4 w-4 mr-2" /> : 
                        <XCircle className="h-4 w-4 mr-2" />
                      }
                      <span className="capitalize">{selectedSalary.status}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Last Updated</p>
                    <p className="font-medium">
                      {selectedSalary.lastUpdated ? format(parseISO(selectedSalary.lastUpdated), 'MMM dd, yyyy') : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 pt-6 border-t">
                <button
                  onClick={() => {
                    setShowEditModal(true);
                    setSelectedSalary(null);
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition"
                >
                  Edit Salary
                </button>
                <button
                  onClick={() => setSelectedSalary(null)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Salary Modal */}
      {showEditModal && selectedSalary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Edit Salary</h2>
                <p className="text-gray-600">Update salary details for {selectedSalary.employee?.fullName}</p>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <XCircle className="h-6 w-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Basic Salary ($)
                </label>
                <input
                  type="number"
                  value={selectedSalary.basicSalary || 0}
                  onChange={(e) => setSelectedSalary({
                    ...selectedSalary,
                    basicSalary: parseFloat(e.target.value)
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="100"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Allowances ($)
                  </label>
                  <input
                    type="number"
                    value={selectedSalary.allowances || 0}
                    onChange={(e) => setSelectedSalary({
                      ...selectedSalary,
                      allowances: parseFloat(e.target.value)
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                    step="100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deductions ($)
                  </label>
                  <input
                    type="number"
                    value={selectedSalary.deductions || 0}
                    onChange={(e) => setSelectedSalary({
                      ...selectedSalary,
                      deductions: parseFloat(e.target.value)
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                    step="100"
                  />
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm text-yellow-700">
                      Net Salary will be calculated automatically: 
                      Basic + Allowances - Deductions = ${(
                        (selectedSalary.basicSalary || 0) + 
                        (selectedSalary.allowances || 0) - 
                        (selectedSalary.deductions || 0)
                      ).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t">
                <button
                  onClick={handleUpdateSalary}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition"
                >
                  Update Salary
                </button>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalaryManagement;