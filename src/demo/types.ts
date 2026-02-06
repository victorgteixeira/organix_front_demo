export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  priority?: "low" | "medium" | "high";
  dueDate?: string;
}

export interface Column {
  id: string;
  name: string;
  color: string;
  position: number;
  tasks: Task[];
}

export interface Board {
  id: string;
  name: string;
  description: string;
  columns: Column[];
}
