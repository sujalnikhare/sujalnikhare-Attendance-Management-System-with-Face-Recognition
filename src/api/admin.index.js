// frontend/src/api/admin.index.js
import attendanceAPI from './admin.attendance.api';
import employeeAPI from './admin.employee.api';
import leaveAPI from './admin.leave.api';
import payrollAPI from './admin.payroll.api';
import reportAPI from './admin.report.api';
import salaryAPI from './admin.salary.api';
import taskAPI from './admin.task.api';

// Export all API modules
export {
  attendanceAPI,
  employeeAPI,
  leaveAPI,
  payrollAPI,
  reportAPI,
  salaryAPI,
  taskAPI,
};

// Default export for convenience
export default {
  attendance: attendanceAPI,
  employee: employeeAPI,
  leave: leaveAPI,
  payroll: payrollAPI,
  report: reportAPI,
  salary: salaryAPI,
  task: taskAPI,
};
