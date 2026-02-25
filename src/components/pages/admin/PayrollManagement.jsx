import React, { useState, useEffect } from 'react';
import {
  DollarSign, Download, Filter, Search, Calendar, Users,
  TrendingUp, CheckCircle, AlertCircle, Eye, Edit, Trash2,
  RefreshCw, Building, CreditCard, FileText, MoreVertical,
  XCircle, Plus, Minus // ADDED MISSING IMPORTS
} from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth } from 'date-fns';
import toast from 'react-hot-toast';
import admin_payrollAPI from '../../../api/admin.payroll.api'; // FIXED IMPORT

const PayrollManagement = () => {
  const [payrolls, setPayrolls] = useState([]);
  const [filteredPayrolls, setFilteredPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState(format(new Date(), 'yyyy-MM'));
  const [statusFilter, setStatusFilter] = useState('all');
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [stats, setStats] = useState({
    totalAmount: 0,
    paid: 0,
    pending: 0,
    employees: 0,
    avgSalary: 0,
  });

  useEffect(() => {
    fetchPayrolls();
    fetchEmployees();
    fetchStats();
  }, [monthFilter]);

  useEffect(() => {
    filterPayrolls();
  }, [payrolls, search, statusFilter]);

  const fetchPayrolls = async () => {
    setIsLoading(true);
    try {
      const response = await    admin_payrollAPI.getPayrolls({ month: monthFilter });
      setPayrolls(response.data.data || []);
    } catch (error) {
      console.error('Error fetching payrolls:', error);
      toast.error('Failed to load payroll data');
      setPayrolls(generateMockPayrolls());
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await admin_payrollAPI.getEmployees?.();
      setEmployees(response?.data?.data || response?.data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
      setEmployees(generateMockEmployees());
    }
  };

  const fetchStats = async () => {
    try {
      const response = await admin_payrollAPI.getPayrollStats?.({ month: monthFilter });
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
    const paid = payrolls.filter(p => p.status === 'paid').length;
    const pending = payrolls.filter(p => p.status === 'pending').length;
    const employees = payrolls.length;
    
    const totalAmount = payrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0);
    const avgSalary = employees > 0 ? totalAmount / employees : 0;

    setStats({
      totalAmount,
      paid,
      pending,
      employees,
      avgSalary: avgSalary.toFixed(2),
    });
  };

  const filterPayrolls = () => {
    let filtered = payrolls;

    if (search) {
      filtered = filtered.filter(payroll =>
        payroll.employee?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        payroll.employee?.employeeId?.toLowerCase().includes(search.toLowerCase()) ||
        payroll.employee?.department?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(payroll => payroll.status === statusFilter);
    }

    setFilteredPayrolls(filtered);
  };

  const handleGeneratePayroll = async () => {
    try {
      await     admin_payrollAPI.generatePayroll({ month: monthFilter });
      toast.success('Payroll generated successfully');
      setShowGenerateModal(false);
      fetchPayrolls();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate payroll');
    }
  };

  const handleProcessPayment = async (payrollId) => {
    try {
      await admin_payrollAPI.processPayment(payrollId);
      toast.success('Payment processed successfully');
      fetchPayrolls();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to process payment');
    }
  };

  const handleExport = () => {
    toast.success('Export functionality will be implemented');
  };

  const handleRefresh = () => {
    fetchPayrolls();
    fetchStats();
    toast.success('Data refreshed');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'processing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'failed': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-4 w-4" />;
      case 'pending': return <AlertCircle className="h-4 w-4" />;
      case 'processing': return <RefreshCw className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const generateMockPayrolls = () => {
    return [
      {
        _id: '1',
        employee: {
          _id: 'e1',
          fullName: 'John Doe',
          employeeId: 'EMP001',
          department: 'Engineering',
          position: 'Senior Developer',
          bankAccount: '****1234',
        },
        month: '2024-01',
        basicSalary: 7000,
        allowances: 1000,
        deductions: 500,
        netSalary: 7500,
        status: 'paid',
        paymentDate: '2024-01-31',
        paymentMethod: 'Bank Transfer',
        notes: 'Regular payment',
      },
      {
        _id: '2',
        employee: {
          _id: 'e2',
          fullName: 'Jane Smith',
          employeeId: 'EMP002',
          department: 'Marketing',
          position: 'Marketing Manager',
          bankAccount: '****5678',
        },
        month: '2024-01',
        basicSalary: 6000,
        allowances: 800,
        deductions: 300,
        netSalary: 6500,
        status: 'pending',
        paymentDate: null,
        paymentMethod: 'Bank Transfer',
        notes: 'Pending approval',
      },
    ];
  };

  const generateMockEmployees = () => {
    return [
      { _id: 'e1', fullName: 'John Doe', department: 'Engineering' },
      { _id: 'e2', fullName: 'Jane Smith', department: 'Marketing' },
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Payroll Management</h1>
              <p className="text-gray-600">Manage employee payroll and payments</p>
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
                onClick={() => setShowGenerateModal(true)}
                className="px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition flex items-center"
              >
                <DollarSign className="h-4 w-4 mr-2" />
                Generate Payroll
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
                  <p className="text-sm text-gray-600 mb-1">Paid</p>
                  <p className="text-xl md:text-2xl font-bold text-green-600">{stats.paid}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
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
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Employees</p>
                  <p className="text-xl md:text-2xl font-bold text-purple-600">{stats.employees}</p>
                </div>
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Users className="h-5 w-5 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow border border-indigo-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Avg Salary</p>
                  <p className="text-xl md:text-2xl font-bold text-indigo-600">
                    ${stats.avgSalary?.toLocaleString() || '0'}
                  </p>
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
                  placeholder="Search by employee..."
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Actions</label>
              <button
                onClick={() => toast.success('Bulk actions coming soon')}
                className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition flex items-center justify-center"
              >
                <MoreVertical className="h-4 w-4 mr-2" />
                Bulk Actions
              </button>
            </div>
          </div>
        </div>

        {/* Payroll Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Employee</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Month</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Basic Salary</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Allowances</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Deductions</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Net Salary</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredPayrolls.length > 0 ? filteredPayrolls.map((payroll) => (
                  <tr key={payroll._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                          <Users className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{payroll.employee?.fullName}</p>
                          <p className="text-sm text-gray-600">{payroll.employee?.employeeId} • {payroll.employee?.department}</p>
                          {payroll.employee?.bankAccount && (
                            <p className="text-xs text-gray-500 flex items-center">
                              <CreditCard className="h-3 w-3 mr-1" />
                              {payroll.employee.bankAccount}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">{payroll.month}</p>
                        <p className="text-gray-600">
                          {payroll.paymentDate ? format(parseISO(payroll.paymentDate), 'MMM dd') : 'Not paid'}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="font-medium">${payroll.basicSalary?.toLocaleString() || '0'}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="text-green-600">+${payroll.allowances?.toLocaleString() || '0'}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="text-red-600">-${payroll.deductions?.toLocaleString() || '0'}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="font-bold text-lg">${payroll.netSalary?.toLocaleString() || '0'}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className={`flex items-center px-3 py-1 rounded-full text-sm ${getStatusColor(payroll.status)}`}>
                        {getStatusIcon(payroll.status)}
                        <span className="ml-2 capitalize">{payroll.status}</span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedPayroll(payroll)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4 text-gray-600" />
                        </button>
                        {payroll.status === 'pending' && (
                          <button
                            onClick={() => handleProcessPayment(payroll._id)}
                            className="p-2 hover:bg-green-100 rounded-lg transition"
                            title="Process Payment"
                          >
                            <DollarSign className="h-4 w-4 text-green-600" />
                          </button>
                        )}
                        <button
                          onClick={() => toast.success('Edit functionality coming soon')}
                          className="p-2 hover:bg-blue-100 rounded-lg transition"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4 text-blue-600" />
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
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No payroll records found</h3>
                      <p className="text-gray-600">Try generating payroll for this month or adjust your filters.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Generate Payroll Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Generate Payroll</h2>
                <p className="text-gray-600">Generate payroll for selected month</p>
              </div>
              <button
                onClick={() => setShowGenerateModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <XCircle className="h-6 w-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Month
                </label>
                <input
                  type="month"
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 mt-0.5" />
                  <div>
                    <p className="font-medium text-yellow-800">Important Notice</p>
                    <p className="text-sm text-yellow-700 mt-1">
                      This will generate payroll for all active employees for the selected month. 
                      Please review attendance and leave records before generating.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t">
                <button
                  onClick={handleGeneratePayroll}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition"
                >
                  Generate Payroll
                </button>
                <button
                  onClick={() => setShowGenerateModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payroll Detail Modal */}
      {selectedPayroll && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Payroll Details</h2>
                <div className="flex items-center space-x-4">
                  <span className="text-gray-600">{selectedPayroll.month}</span>
                  <div className={`flex items-center px-3 py-1 rounded-full text-sm ${getStatusColor(selectedPayroll.status)}`}>
                    {getStatusIcon(selectedPayroll.status)}
                    <span className="ml-2 capitalize">{selectedPayroll.status}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedPayroll(null)}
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
                    <h3 className="text-xl font-bold text-gray-900">{selectedPayroll.employee?.fullName}</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {selectedPayroll.employee?.employeeId}
                      </span>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        {selectedPayroll.employee?.department}
                      </span>
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                        {selectedPayroll.employee?.position}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Salary Breakdown */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                <h3 className="font-semibold text-gray-900 mb-4">Salary Breakdown</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Basic Salary</span>
                    <span className="font-bold text-lg">${selectedPayroll.basicSalary?.toLocaleString() || '0'}</span>
                  </div>
                  
                  {selectedPayroll.allowances > 0 && (
                    <div className="flex justify-between items-center">
                      <div className="flex items-center text-green-600">
                        <Plus className="h-4 w-4 mr-2" />
                        <span>Allowances</span>
                      </div>
                      <span className="font-bold text-green-600">+${selectedPayroll.allowances?.toLocaleString() || '0'}</span>
                    </div>
                  )}
                  
                  {selectedPayroll.deductions > 0 && (
                    <div className="flex justify-between items-center">
                      <div className="flex items-center text-red-600">
                        <Minus className="h-4 w-4 mr-2" />
                        <span>Deductions</span>
                      </div>
                      <span className="font-bold text-red-600">-${selectedPayroll.deductions?.toLocaleString() || '0'}</span>
                    </div>
                  )}
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-900">Net Salary</span>
                      <span className="text-2xl font-bold text-gray-900">
                        ${selectedPayroll.netSalary?.toLocaleString() || '0'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
                <h3 className="font-semibold text-gray-900 mb-4">Payment Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Payment Method</p>
                    <p className="font-medium">{selectedPayroll.paymentMethod || 'Bank Transfer'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Bank Account</p>
                    <p className="font-medium">{selectedPayroll.employee?.bankAccount || 'Not provided'}</p>
                  </div>
                  {selectedPayroll.paymentDate && (
                    <>
                      <div>
                        <p className="text-sm text-gray-600">Payment Date</p>
                        <p className="font-medium">{format(parseISO(selectedPayroll.paymentDate), 'MMM dd, yyyy')}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Payment Time</p>
                        <p className="font-medium">{format(parseISO(selectedPayroll.paymentDate), 'hh:mm a')}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Notes */}
              {selectedPayroll.notes && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Notes</h3>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-gray-700">{selectedPayroll.notes}</p>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-4 pt-6 border-t">
                {selectedPayroll.status === 'pending' && (
                  <button
                    onClick={() => {
                      handleProcessPayment(selectedPayroll._id);
                      setSelectedPayroll(null);
                    }}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition"
                  >
                    Process Payment
                  </button>
                )}
                <button
                  onClick={() => setSelectedPayroll(null)}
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

export default PayrollManagement;