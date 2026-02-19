
export enum UserRole {
  GUEST = 'GUEST',
  STUDENT = 'STUDENT',
  STAFF = 'STAFF'
}

export enum AppView {
  LANDING = 'LANDING',
  STUDENT_HOME = 'STUDENT_HOME',
  STUDENT_REPORT = 'STUDENT_REPORT',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  ALL_ISSUES = 'ALL_ISSUES',
  PROFILE = 'PROFILE',
  HELP = 'HELP'
}

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export type IssueStatus = 'pending' | 'in-progress' | 'waiting' | 'completed' | 'cancelled';

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  type: 'status' | 'comment' | 'assignment' | 'upload' | 'system';
  issueId?: string; // Link back to issue
}

export interface Comment {
  id: string;
  user: string;
  role: UserRole;
  message: string;
  timestamp: string;
  isInternal?: boolean;
}

export interface Issue {
  id: string;
  topic: string;
  description: string;
  location: string;
  category: string;
  status: IssueStatus;
  priority: Priority;
  reportedBy: string;
  reportedDate: string;
  dueDate: string; // For SLA
  assignedTo?: string; // Team or Person
  logs: ActivityLog[];
  comments: Comment[];
  isDuplicate?: boolean;
  tags?: string[];
}
