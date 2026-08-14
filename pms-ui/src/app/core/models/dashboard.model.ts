export interface DepartmentEmployeeCount {
  departmentName: string;
  employeeCount: number;
}

export interface Dashboard {
  totalEmployees: number;
  activeEmployees: number;
  totalProjects: number;
  activeProjects: number;
  departmentWiseEmployeeCount: DepartmentEmployeeCount[];
}
