export type TaskPriority = 'Haute' | 'Moyenne' | 'Basse';
export type TaskStatus = 'En attente' | 'En cours' | 'Terminé';

export interface Task {
  id: number;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  assigneeId?: number;
  dueDate?: string;
  description?: string;
}

// Event sent by TaskList (task + new status) and completed by ProjectCard (+ projectId).
export interface TaskStatusChange {
  taskId: number;
  status: TaskStatus;
}

export interface ProjectTaskStatusChange extends TaskStatusChange {
  projectId: number;
}

export interface ProjectTaskDelete {
  projectId: number;
  taskId: number;
}

export type TaskFilter = 'Tous' | 'En cours' | 'Terminé';