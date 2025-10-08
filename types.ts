
export enum JobTitle {
  IMAM = 'امام',
  IMAM_DAWAH = 'امام صندوق دعوة',
  IMAM_FARD = 'امام فرض',
  MUEZZIN_SERVANT = 'مؤذن وخادم',
}

export enum LeaveType {
  ANNUAL = 'سنوية',
  SICK = 'مرضية',
}

export enum LeaveStatus {
  PENDING = 'قيد المراجعة',
  APPROVED = 'موافق عليها',
  REJECTED = 'مرفوضة',
}

export interface Employee {
  id: string; // National ID
  fullName: string;
  employeeId: string;
  hireDate: string;
  jobTitle: string; // صفة التعيين
  qualification: string;
  specialization: string;
  categoryGrade: string;
  phone: string;
  workCenter: string;
  region: string;
  location: string;
  mosqueId: string;
  annualLeaveBalance: number;
  sickLeaveBalance: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string; // National ID of the employee
  fullName: string;
  employeeNumber: string;
  mosqueName: string;
  substituteEmployee: string;
  jobTitle: JobTitle;
  leaveType: LeaveType;
  sickLeaveAttachment?: string; // a base64 string or url
  days: number;
  startDate: string;
  endDate: string;
  phone: string;
  status: LeaveStatus;
  requestDate: string;
}
