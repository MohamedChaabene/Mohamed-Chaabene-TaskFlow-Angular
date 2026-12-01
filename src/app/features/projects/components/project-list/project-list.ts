import { NgClass } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../../core/services/project.service';
import { Project } from '../../models/project.model';
import { ProjectTaskDelete, ProjectTaskStatusChange, TaskFilter } from '../../models/task.model';
import { ProjectCard } from '../project-card/project-card';

@Component({
  selector: 'app-project-list',
  imports: [FormsModule, NgClass, ProjectCard],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css'
})
export class ProjectList {
  private readonly projectService = inject(ProjectService);

  // Read-only signal owned by the service (shared with UserList).
  projects = this.projectService.projects;
  loading = this.projectService.loading;
  error = this.projectService.error;
  searchTerm = signal('');
  statusFilter = signal<TaskFilter>('Tous');
  readonly filters: { value: TaskFilter; label: string }[] = [
    { value: 'Tous', label: 'Toutes' },
    { value: 'En cours', label: 'En cours' },
    { value: 'Terminé', label: 'Terminées' }
  ];

  filteredProjects = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.projects().filter(project => project.name.toLowerCase().includes(term));
  });

  constructor() {
    this.projectService.getProjects().subscribe();
  }

  onProjectSelected(project: Project): void {
    console.log(project);
  }

  onTaskStatusChange(change: ProjectTaskStatusChange): void {
    this.projectService.updateTaskStatus(change);
  }

  onTaskDelete(change: ProjectTaskDelete): void {
    this.projectService.deleteTask(change);
  }

  onProjectDelete(projectId: number): void {
    this.projectService.deleteProject(projectId);
  }
}