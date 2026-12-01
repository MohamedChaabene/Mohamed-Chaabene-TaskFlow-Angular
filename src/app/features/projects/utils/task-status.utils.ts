import { TaskStatus } from '../models/task.model';

// Status cycle used by the status button of TaskItem.
const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  'En attente': 'En cours',
  'En cours': 'Terminé',
  'Terminé': 'En attente'
};

export function nextStatus(status: TaskStatus): TaskStatus {
  return NEXT_STATUS[status];
}