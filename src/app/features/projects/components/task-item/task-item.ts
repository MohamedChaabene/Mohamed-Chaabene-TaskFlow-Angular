import { DatePipe, NgClass, NgStyle } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { OverdueDirective } from '../../../../shared/directives/overdue.directive';
import { TooltipDirective } from '../../../../shared/directives/tooltip.directive';
import { DeadlinePipe } from '../../../../shared/pipes/deadline.pipe';
import { TruncatePipe } from '../../../../shared/pipes/truncate.pipe';
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';
import { nextStatus } from '../../utils/task-status.utils';

@Component({
  selector: 'app-task-item',
  imports: [
    DatePipe, NgClass, NgStyle, TruncatePipe, DeadlinePipe,
    HighlightDirective, OverdueDirective, TooltipDirective
  ],
  host: { class: 'block' },
  templateUrl: './task-item.html',
  styleUrl: './task-item.css'
})
export class TaskItem {
  task = input.required<Task>();
  showAssignee = input(true);
  assigneeName = input('Non assignée');
  canChangeStatus = input(true);
  canDelete = input(true);

  taskStatusChange = output<TaskStatus>();
  taskDelete = output<void>();

  private readonly statusStyles: Record<TaskStatus, string> = {
    'En attente': 'border-yellow-500 bg-yellow-50',
    'En cours': 'border-blue-500 bg-blue-50',
    'Terminé': 'border-green-500 bg-green-50'
  };

  private readonly priorityStyles: Record<TaskPriority, string> = {
    'Haute': 'text-red-600 font-semibold',
    'Moyenne': 'text-orange-600',
    'Basse': 'text-gray-500'
  };

  // Progress of the task by status, shown by the ngStyle bar.
  private readonly progressByStatus: Record<TaskStatus, number> = {
    'En attente': 0,
    'En cours': 50,
    'Terminé': 100
  };

  private readonly progressColors: Record<TaskStatus, string> = {
    'En attente': '#eab308',
    'En cours': '#3b82f6',
    'Terminé': '#22c55e'
  };

  statusClass = computed(() => this.statusStyles[this.task().status]);
  priorityClass = computed(() => this.priorityStyles[this.task().priority]);
  progress = computed(() => this.progressByStatus[this.task().status]);
  progressColor = computed(() => this.progressColors[this.task().status]);
  next = computed(() => nextStatus(this.task().status));

  changeStatus(): void {
    this.taskStatusChange.emit(this.next());
  }
  
  deleteTask(): void {
    this.taskDelete.emit();
  }
}