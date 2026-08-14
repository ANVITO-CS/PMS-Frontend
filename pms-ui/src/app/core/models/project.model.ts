export enum ProjectStatus {
  NotStarted = 'NotStarted',
  InProgress = 'InProgress',
  OnHold = 'OnHold',
  Completed = 'Completed'
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  [ProjectStatus.NotStarted]: 'Not Started',
  [ProjectStatus.InProgress]: 'In Progress',
  [ProjectStatus.OnHold]: 'On Hold',
  [ProjectStatus.Completed]: 'Completed'
};

export const PROJECT_STATUS_CSS_CLASS: Record<ProjectStatus, string> = {
  [ProjectStatus.NotStarted]: 'not-started',
  [ProjectStatus.InProgress]: 'in-progress',
  [ProjectStatus.OnHold]: 'on-hold',
  [ProjectStatus.Completed]: 'completed'
};

export interface ProjectListItem {
  id: number;
  projectCode: string;
  name: string;
  startDate: string;
  endDate: string | null;
  status: ProjectStatus;
  assignedEmployeeCount: number;
  taskCount: number;
}

export interface ProjectEmployee {
  id: number;
  employeeId: number;
  employeeName: string;
  allocationPercent: number;
  assignedDateUtc: string;
}

export interface ProjectTask {
  id: number;
  projectId: number;
  taskName: string;
  employeeId: number;
  employeeName: string;
  estimatedHours: number;
  actualHours: number | null;
  status: ProjectTaskStatus;
}

export enum ProjectTaskStatus {
  ToDo = 'ToDo',
  InProgress = 'InProgress',
  Completed = 'Completed'
}

export const TASK_STATUS_LABELS: Record<ProjectTaskStatus, string> = {
  [ProjectTaskStatus.ToDo]: 'To Do',
  [ProjectTaskStatus.InProgress]: 'In Progress',
  [ProjectTaskStatus.Completed]: 'Completed'
};

export interface ProjectDetail {
  id: number;
  projectCode: string;
  name: string;
  startDate: string;
  endDate: string | null;
  status: ProjectStatus;
  rowVersion: string;
  assignedEmployees: ProjectEmployee[];
  tasks: ProjectTask[];
}

export interface ProjectCreate {
  projectCode: string;
  name: string;
  startDate: string;
  endDate: string | null;
  status: ProjectStatus;
}

export interface ProjectUpdate extends ProjectCreate {
  rowVersion: string;
}

export interface AssignEmployeeRequest {
  employeeId: number;
  allocationPercent: number;
}

export interface ProjectTaskCreate {
  taskName: string;
  employeeId: number;
  estimatedHours: number;
  actualHours: number | null;
  status: ProjectTaskStatus;
}

export type ProjectTaskUpdate = ProjectTaskCreate;
