import {
  CurrencyPipe, DatePipe, DecimalPipe, KeyValuePipe,
  NgStyle, PercentPipe, SlicePipe, UpperCasePipe
} from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
import { Project, ProjectStatus } from '../../models/project.model';
import { ProjectTaskDelete, ProjectTaskStatusChange, TaskFilter, TaskPriority, TaskStatusChange } from '../../models/task.model';
import { TaskList } from '../task-list/task-list';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { FavoritesService } from '../../../../core/services/favorites.service';

@Component({
  selector: 'app-project-card',
  imports: [
    TaskList, UpperCasePipe, DatePipe, CurrencyPipe,
    PercentPipe, DecimalPipe, SlicePipe, KeyValuePipe, NgStyle, HighlightDirective
  ],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css'
})
export class ProjectCard {
  private readonly favorites = inject(FavoritesService);

  project = input.required<Project>();
  projectSelected = output<Project>();

  taskStatusChange = output<ProjectTaskStatusChange>();
  taskDelete = output<ProjectTaskDelete>();
  projectDelete = output<number>();
  statusFilter = input<TaskFilter>('Tous');
  isFavorite = computed(() => this.favorites.isFavorite(this.project().id));

  // Bonus: tasks shown after the status filter (counters still use all tasks).
  filteredTasks = computed(() => {
    const filter = this.statusFilter();
    const tasks = this.project().tasks;
    return filter === 'Tous' ? tasks : tasks.filter(task => task.status === filter);
  });

  // Part 4: number of finished tasks, then ratio 0..1 and percentage 0..100.
  doneCount = computed(
    () => this.project().tasks.filter(task => task.status === 'Terminé').length
  );

  completionRate = computed(() => {
    const total = this.project().tasks.length;
    return total === 0 ? 0 : this.doneCount() / total;
  });

  progressPercent = computed(() => this.completionRate() * 100);

  averageCost = computed(() => {
    const { tasks, budget } = this.project();
    return tasks.length > 0 ? budget / tasks.length : 0;
  });

  priorityCounts = computed(() => {
    const counts: Record<TaskPriority, number> = { Basse: 0, Haute: 0, Moyenne: 0 };
    for (const task of this.project().tasks) {
      counts[task.priority]++;
    }
    return counts;
  });
  // Red under 34 %, orange up to 66 %, green above.
  get barColor(): string {
    const percent = this.progressPercent();
    if (percent < 34) {
      return '#ef4444';
    }
    if (percent <= 66) {
      return '#f59e0b';
    }
    return '#22c55e';
  }

  private readonly statusStyles: Record<ProjectStatus, string> = {
    'En attente': 'bg-yellow-100 text-yellow-800',
    'En cours': 'bg-blue-100 text-blue-800',
    'Terminé': 'bg-green-100 text-green-800'
  };

  statusClass(): string {
    return this.statusStyles[this.project().status];
  }

  selectProject(): void {
    this.projectSelected.emit(this.project());
  }
  // Adds the project id and passes the event up. The input data is never modified.
  onTaskStatusChange(change: TaskStatusChange): void {
    this.taskStatusChange.emit({ projectId: this.project().id, ...change });
  }

  onTaskDelete(taskId: number): void {
    this.taskDelete.emit({ projectId: this.project().id, taskId });
  }

  onProjectDelete(): void {
    this.projectDelete.emit(this.project().id);
  }
  
  toggleFavorite(event: Event): void {
    event.stopPropagation(); // safety: the click must not reach anything around the button
    this.favorites.toggle(this.project().id);
  }
}