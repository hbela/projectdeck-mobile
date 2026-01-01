export interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  label: string | null;
  code: string;
  projectId?: string | null;
  startDate?: Date | null;
  expectedEndDate?: Date | null;
  endDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name?: string;
}
