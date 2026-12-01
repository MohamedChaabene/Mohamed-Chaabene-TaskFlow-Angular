import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, defer, map, of, tap } from 'rxjs';
import { Project } from '../../features/projects/models/project.model';
import { ProjectTaskDelete, ProjectTaskStatusChange } from '../../features/projects/models/task.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/projects';

  readonly id = Math.random().toString(36).slice(2, 8);

  // Shared state: every component reads this same signal.
  private readonly _projects = signal<Project[]>([]);
  readonly projects = this._projects.asReadonly();

  // Part 2.7: loading state and error message.
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();

  private loaded = false;

  constructor() {
    console.log('ProjectService créé, id =', this.id);
  }

  // One HTTP request only: later calls keep the shared state.
  getProjects(): Observable<Project[]> {
    return defer(() => {
      if (this.loaded || this._loading()) {
        return of(this._projects());
      }
      this._loading.set(true);
      this._error.set(null);
      return this.http.get<Project[]>(this.apiUrl).pipe(
        // json-server 1.x sends ids as strings ("1"): the models use numbers.
        map(projects => projects.map(project => ({ ...project, id: Number(project.id) }))),
        tap(projects => {
          this._projects.set(projects);
          this.loaded = true;
          this._loading.set(false);
        }),
        catchError(() => {
          this._loading.set(false);
          this._error.set('Impossible de charger les projets. Vérifiez que json-server est démarré.');
          return of([] as Project[]);
        })
      );
    });
  }

  // Immutable update: new project and new task objects (local state only).
  updateTaskStatus(change: ProjectTaskStatusChange): void {
    this._projects.update(projects =>
      projects.map(project =>
        project.id !== change.projectId
          ? project
          : {
            ...project,
            tasks: project.tasks.map(task =>
              task.id === change.taskId ? { ...task, status: change.status } : task
            )
          }
      )
    );
  }

  deleteTask(change: ProjectTaskDelete): void {
    this._projects.update(projects =>
      projects.map(project =>
        project.id !== change.projectId
          ? project
          : { ...project, tasks: project.tasks.filter(task => task.id !== change.taskId) }
      )
    );
  }

  deleteProject(projectId: number): void {
    this._projects.update(projects => projects.filter(project => project.id !== projectId));
  }
}