export type CurrentUser = {
  id: string;
  username: string;
  fullName: string;
  roleCode: string;
  roleLevel: number;
  departmentId?: string | null;
  departmentName?: string | null;
  departmentGroupIds: string[];
};

export type LoginResponse = {
  accessToken: string;
  expiresAt: string;
  user: CurrentUser;
};

export type Department = {
  id: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
};

export type DepartmentGroup = {
  id: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  departments: Department[];
};

export type Role = {
  id: string;
  code: string;
  name: string;
  level: number;
};

export type User = {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  phoneNumber?: string;
  isActive: boolean;
  roleCode: string;
  roleLevel: number;
  departmentId?: string;
  departmentName?: string;
};

export type Position = {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
};

export type Employee = {
  id: string;
  employeeCode: string;
  fullName: string;
  departmentId: string;
  departmentName: string;
  positionId: string;
  positionName: string;
  userId?: string;
  email?: string;
  phoneNumber?: string;
  managerEmployeeId?: string | null;
  managerEmployeeName?: string | null;
  isActive: boolean;
};

export type AssignableUser = {
  userId: string;
  fullName: string;
  username: string;
  roleCode: string;
  roleLevel: number;
  departmentId?: string | null;
  departmentName?: string | null;
  employeeId?: string | null;
  employeeCode?: string | null;
  managerEmployeeId?: string | null;
  managerEmployeeName?: string | null;
};

export type TaskFile = {
  id: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  relativePath: string;
  downloadUrl: string;
  attachmentType: number;
  uploadedByUserId: string;
  uploadedByName: string;
  createdAt: string;
};

export type TaskProgressLog = {
  id: string;
  progressPercent: number;
  status: number;
  note?: string;
  actionByUserId: string;
  actionByName: string;
  createdAt: string;
  files: TaskFile[];
};

export type TaskItem = {
  id: string;
  taskCode: string;
  title: string;
  description?: string;
  departmentId: string;
  departmentName: string;
  assignedByUserId: string;
  assignedByName: string;
  assignedToUserId: string;
  assignedToName: string;
  dueDate: string;
  priority: number;
  status: number;
  sourceType: number;
  progressPercent: number;
  isOverdue: boolean;
  resultSummary?: string;
  createdAt: string;
  assignmentFiles: TaskFile[];
  progressLogs: TaskProgressLog[];
};

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  message: string;
  relatedEntityId?: string | null;
  relatedEntityType?: string | null;
  isRead: boolean;
  createdAt: string;
};

export type DashboardSummary = {
  totalTasks: number;
  myTasks: number;
  completedTasks: number;
  overdueTasks: number;
  visibleDepartments: number;
};
