export interface EmployeeListItem {
  id: number;
  fullName: string;
  email: string;
  isActive: boolean;
  departmentId: number;
  departmentName: string;
  totalAllocationPercent: number;
}

export interface EmployeeCreate {
  fullName: string;
  email: string;
  departmentId: number;
  isActive: boolean;
}

export type EmployeeUpdate = EmployeeCreate;
