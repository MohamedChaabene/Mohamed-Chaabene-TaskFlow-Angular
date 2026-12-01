import { Component, inject, input, output } from '@angular/core';
import { UserService } from '../../../../core/services/user.service';
import { Task, TaskStatus, TaskStatusChange } from '../../models/task.model';
import { TaskItem } from '../task-item/task-item';

@Component({
  selector: 'app-task-list',
  imports: [TaskItem],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css'
})
export class TaskList {
  private readonly userService = inject(UserService);

  tasks = input.required<Task[]>();
  showAssignee = input(true);
  canChangeStatus = input(true);
  canDelete = input(true);
  taskStatusChange = output<TaskStatusChange>();
  taskDelete = output<number>();

  // Shared signal owned by UserService: users are loaded once for all TaskList instances.
  users = this.userService.users;

  constructor() {
    this.userService.getUsers().subscribe(); // does nothing after the first load
  }

  // TaskList resolves the name with the existing UserService; TaskItem only receives a string.
  assigneeName(assigneeId?: number): string {
    return this.users().find(user => user.id === assigneeId)?.name ?? 'Non assignée';
  }

  onTaskStatusChange(taskId: number, status: TaskStatus): void {
    this.taskStatusChange.emit({ taskId, status });
  }

  onTaskDelete(taskId: number): void {
    this.taskDelete.emit(taskId);
  }
}