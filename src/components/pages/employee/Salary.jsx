import React from 'react';
import { DollarSign, Download, FileText, TrendingUp } from 'lucide-react';

const Salary = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Salary</h1>
          <p className="text-gray-600">View your salary details and payslips</p>
        </div>
        
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <div className="text-center py-12">
            <DollarSign className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Salary Management</h3>
            <p className="text-gray-600">This feature is under development</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Salary;