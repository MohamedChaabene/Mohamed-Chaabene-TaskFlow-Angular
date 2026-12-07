# TaskFlow - current state after TP5 + Eya's bonus (auto-generated from my real project)

Notes: TP5 done (Supprimer button + status filter bonus included). Default app.spec.ts fails (expects 'Hello, TaskFlow'): known, not mine.

## package.json
```json
{
  "name": "task-flow",
  "version": "0.0.0",
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "build": "ng build",
    "watch": "ng build --watch --configuration development",
    "test": "ng test",
    "api": "json-server --watch db.json --port 3000"
  },
  "private": true,
  "packageManager": "npm@11.17.0",
  "dependencies": {
    "@angular/common": "^22.2.0",
    "@angular/compiler": "^22.2.0",
    "@angular/core": "^22.2.0",
    "@angular/forms": "^22.2.0",
    "@angular/platform-browser": "^22.2.0",
    "@angular/router": "^22.2.0",
    "@tailwindcss/postcss": "^4.3.5",
    "postcss": "^8.5.33",
    "rxjs": "~7.8.0",
    "tailwindcss": "^4.3.5",
    "tslib": "^2.3.0"
  },
  "devDependencies": {
    "@angular/build": "^22.2.0",
    "@angular/cli": "^22.2.0",
    "@angular/compiler-cli": "^22.2.0",
    "jsdom": "^30.0.0",
    "json-server": "^1.0.0-beta.15",
    "prettier": "^3.8.1",
    "typescript": "~6.0.2",
    "vitest": "^5.0.0"
  }
}
```

## src\app\app.config.ts
```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TODAY } from './shared/tokens/today.token';
import { provideHttpClient } from '@angular/common/http';

registerLocaleData(localeFr);
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: 'fr' },
    { provide: TODAY, useValue: () => new Date(2026, 9, 7) }
  ]
};
```

## src\app\app.css
```css
(empty file)
```

## src\app\app.html
```html
<main class="min-h-screen bg-gray-100">
  <app-header />
  <div class="flex justify-center pt-6">
    <app-view-toggle [view]="view()" (viewChange)="view.set($event)" />
  </div>

  @if (view() === 'tasks') {
  <app-project-list />
  } @else {
  <app-user-list />
  }
</main>
```

## src\app\app.routes.ts
```ts
import { Routes } from '@angular/router';

export const routes: Routes = [];
```

## src\app\app.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, TaskFlow');
  });
});
```

## src\app\app.ts
```ts
import { Component, signal } from '@angular/core';
import { ProjectList } from './features/projects/components/project-list/project-list';
import { UserList } from './features/users/components/user-list/user-list';
import { ViewMode, ViewToggle } from './shared/components/view-toggle/view-toggle';
import { Header } from './shared/components/header/header';

@Component({
  selector: 'app-root',
  imports: [Header, ProjectList, UserList, ViewToggle],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  view = signal<ViewMode>('tasks');
}
```

## src\app\core\services\favorites.service.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  let service: FavoritesService;

  beforeEach(() => {
    service = TestBed.inject(FavoritesService);
  });

  it('commence sans favori', () => {
    expect(service.count()).toBe(0);
    expect(service.isFavorite(1)).toBe(false);
  });

  it('toggle ajoute puis retire un projet', () => {
    service.toggle(1);
    expect(service.isFavorite(1)).toBe(true);
    service.toggle(1);
    expect(service.isFavorite(1)).toBe(false);
  });

  it('count suit le nombre de favoris', () => {
    service.toggle(1);
    service.toggle(2);
    service.toggle(3);
    expect(service.count()).toBe(3);
    service.toggle(2);
    expect(service.count()).toBe(2);
  });

  it('remplace le tableau au lieu de le modifier (mise à jour immuable)', () => {
    const before = service.ids();
    service.toggle(1);
    expect(service.ids()).not.toBe(before);
    expect(before).toEqual([]);
  });
});
```

## src\app\core\services\favorites.service.ts
```ts
import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  // Favorite project ids. In memory only: lost when the page is reloaded.
  private readonly _ids = signal<number[]>([]);
  readonly ids = this._ids.asReadonly();
  readonly count = computed(() => this._ids().length);

  // Immutable update: always a new array.
  toggle(id: number): void {
    this._ids.update(ids => (ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]));
  }

  isFavorite(id: number): boolean {
    return this._ids().includes(id);
  }
}
```

## src\app\core\services\project.service.spec.ts
```ts
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ProjectService } from './project.service';

const URL = 'http://localhost:3000/projects';
// json-server 1.x sends the ids as strings.
const FAKE = [
  { id: '1', name: 'A', description: '', status: 'En cours', startDate: '2026-10-01', budget: 1, tasks: [] },
  { id: '2', name: 'B', description: '', status: 'En attente', startDate: '2026-10-02', budget: 2, tasks: [] }
];

describe('ProjectService', () => {
  let service: ProjectService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ProjectService);
    http = TestBed.inject(HttpTestingController);
  });

  it('charge les projets avec une seule requête et convertit les id en nombres', () => {
    service.getProjects().subscribe();
    service.getProjects().subscribe(); // while loading: no second request
    http.expectOne(URL).flush(FAKE);
    expect(service.projects().map(project => project.id)).toEqual([1, 2]);
    service.getProjects().subscribe(); // already loaded: no request
    http.expectNone(URL);
  });

  it('met loading à true pendant la requête puis à false', () => {
    expect(service.loading()).toBe(false);
    service.getProjects().subscribe();
    expect(service.loading()).toBe(true);
    http.expectOne(URL).flush(FAKE);
    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
  });

  it('renseigne error quand le serveur répond par une erreur', () => {
    service.getProjects().subscribe();
    http.expectOne(URL).flush(null, { status: 500, statusText: 'Server Error' });
    expect(service.loading()).toBe(false);
    expect(service.error()).toContain('Impossible de charger');
    expect(service.projects()).toEqual([]);
  });

  it('supprime un projet de l’état partagé', () => {
    service.getProjects().subscribe();
    http.expectOne(URL).flush(FAKE);
    service.deleteProject(1);
    expect(service.projects().map(project => project.id)).toEqual([2]);
  });
});
```

## src\app\core\services\project.service.ts
```ts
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
```

## src\app\core\services\user.service.spec.ts
```ts
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { User } from '../../features/users/models/user.model';
import { UserService } from './user.service';

const URL = 'http://localhost:3000/users';
// json-server 1.x sends the ids as strings.
const FAKE = [
  { id: '1', name: 'Amira', email: 'a@taskflow.tn', role: 'Développeur', active: true },
  { id: '2', name: 'Youssef', email: 'y@taskflow.tn', role: 'Chef de projet', active: true }
];

describe('UserService', () => {
  let service: UserService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
  });

  it('charge les utilisateurs une seule fois et convertit les id en nombres', () => {
    service.getUsers().subscribe();
    service.getUsers().subscribe();
    http.expectOne(URL).flush(FAKE);
    expect(service.users().map(user => user.id)).toEqual([1, 2]);
    service.getUsers().subscribe();
    http.expectNone(URL);
  });

  it('met loading à true pendant la requête puis à false', () => {
    service.getUsers().subscribe();
    expect(service.loading()).toBe(true);
    http.expectOne(URL).flush(FAKE);
    expect(service.loading()).toBe(false);
  });

  it('renseigne error quand le serveur répond par une erreur', () => {
    service.getUsers().subscribe();
    http.expectOne(URL).flush(null, { status: 500, statusText: 'Server Error' });
    expect(service.loading()).toBe(false);
    expect(service.error()).toContain('Impossible de charger');
  });

  it('getUserById renvoie un utilisateur avec un id numérique', () => {
    let result: User | undefined;
    service.getUserById(2).subscribe(user => (result = user));
    http.expectOne(`${URL}/2`).flush(FAKE[1]);
    expect(result?.id).toBe(2);
  });
});
```

## src\app\core\services\user.service.ts
```ts
import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, defer, map, of, tap } from 'rxjs';
import { User } from '../../features/users/models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/users';

  readonly id = Math.random().toString(36).slice(2, 8);

  // Users are loaded once into a signal; TaskList and UserList only read it.
  private readonly _users = signal<User[]>([]);
  readonly users = this._users.asReadonly();

  // Part 2.7: loading state and error message.
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();

  private loaded = false;

  constructor() {
    console.log('UserService créé, id =', this.id);
  }

  getUsers(): Observable<User[]> {
    return defer(() => {
      if (this.loaded || this._loading()) {
        return of(this._users());
      }
      this._loading.set(true);
      this._error.set(null);
      return this.http.get<User[]>(this.apiUrl).pipe(
        // json-server 1.x sends ids as strings ("1"): the models use numbers.
        map(users => users.map(user => ({ ...user, id: Number(user.id) }))),
        tap(users => {
          this._users.set(users);
          this.loaded = true;
          this._loading.set(false);
        }),
        catchError(() => {
          this._loading.set(false);
          this._error.set('Impossible de charger les utilisateurs. Vérifiez que json-server est démarré.');
          return of([] as User[]);
        })
      );
    });
  }

  getUserById(id: number): Observable<User | undefined> {
    return this.http.get<User>(`${this.apiUrl}/${id}`).pipe(
      map(user => ({ ...user, id: Number(user.id) })),
      catchError(() => of(undefined))
    );
  }
}
```

## src\app\features\projects\components\project-card\project-card.css
```css
(empty file)
```

## src\app\features\projects\components\project-card\project-card.html
```html
<article class="rounded-lg bg-white p-6 shadow-lg" appHighlight="#e0f2fe">
  <div class="flex items-start justify-between gap-3">
    <h2 class="text-xl font-semibold text-gray-900">{{ project().name | uppercase }}</h2>
    <div class="flex shrink-0 items-center gap-2">
      <button type="button" class="text-xl leading-none text-yellow-500 transition hover:scale-110"
        [attr.aria-label]="isFavorite() ? 'Retirer des favoris' : 'Ajouter aux favoris'"
        (click)="toggleFavorite($event)">
        {{ isFavorite() ? '★' : '☆' }}
      </button>
      <span class="whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold" [class]="statusClass()">
        {{project().status }}
      </span>
    </div>
  </div>

  <p class="mt-2 text-gray-600">{{ project().description }}</p>

  <dl class="mt-3 grid grid-cols-2 gap-2 text-sm">
    <div>
      <dt class="text-gray-500">Début</dt>
      <dd class="font-medium text-gray-900">{{ project().startDate | date: 'dd MMMM yyyy' }}</dd>
    </div>
    <div>
      <dt class="text-gray-500">Budget</dt>
      <dd class="font-medium text-gray-900">{{ project().budget | currency: 'TND' : 'code' : '1.2-2' }}</dd>
    </div>
    @if (project().tasks.length > 0) {
    <div>
      <dt class="text-gray-500">Réalisation</dt>
      <dd class="font-medium text-gray-900">
        {{ doneCount() }} / {{ project().tasks.length }} terminées
        ({{ completionRate() | percent: '1.0-0' }})</dd>
    </div>
    <div>
      <dt class="text-gray-500">Coût moyen / tâche</dt>
      <dd class="font-medium text-gray-900">{{ averageCost() | number: '1.0-0' }}</dd>
    </div>
    }
  </dl>

  @if (project().tasks.length > 0) {
  <div class="mt-3 h-2 w-full rounded-full bg-gray-200">
    <div class="h-2 rounded-full" [ngStyle]="{ width: progressPercent() + '%', 'background-color': barColor }">
    </div>
  </div>
  }

  @if (project().tasks.length === 0) {
  <p class="mt-2 text-xs font-medium text-gray-500">Aucune tâche pour le moment</p>
  } @else if (completionRate() === 1) {
  <p class="mt-2 text-xs font-medium text-green-700">Projet terminé</p>
  } @else if (completionRate() > 0) {
  <p class="mt-2 text-xs font-medium text-blue-700">En progression</p>
  } @else {
  <p class="mt-2 text-xs font-medium text-yellow-700">Pas encore démarré</p>
  }

  <div class="mt-3 flex flex-wrap gap-2 text-xs">
    @for (entry of priorityCounts() | keyvalue; track entry.key) {
    <span class="rounded bg-gray-100 px-2 py-1 text-gray-700">{{ entry.key }} : {{ entry.value }}</span>
    }
  </div>

  <h3 class="mb-2 mt-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
    Tâches
  </h3>
  <app-task-list [tasks]="filteredTasks() | slice: 0 : 3" (taskStatusChange)="onTaskStatusChange($event)"
    (taskDelete)="onTaskDelete($event)" />

  <button type="button" class="mt-4 rounded bg-blue-600 px-4 py-2 text-white transition
                 hover:bg-blue-700" (click)="selectProject()">
    Sélectionner
  </button>

  <button type="button" class="ml-2 mt-4 rounded bg-red-600 px-4 py-2 text-white transition
                 hover:bg-red-700" (click)="onProjectDelete()">
    Supprimer le projet
  </button>
</article>
```

## src\app\features\projects\components\project-card\project-card.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TODAY } from '../../../../shared/tokens/today.token';
import { Project } from '../../models/project.model';
import { ProjectTaskStatusChange, Task, TaskStatus } from '../../models/task.model';
import { ProjectCard } from './project-card';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

function makeProject(statuses: TaskStatus[]): Project {
  const tasks = statuses.map((status, index): Task => ({
    id: index + 1,
    title: `Tâche ${index + 1}`,
    priority: 'Basse',
    status
  }));
  return {
    id: 7, name: 'Projet test', description: 'Test', status: 'En cours',
    startDate: '2026-10-01', budget: 1000, tasks
  };
}

function createCard(project: Project): ProjectCard {
  const fixture = TestBed.createComponent(ProjectCard);
  fixture.componentRef.setInput('project', project);
  fixture.detectChanges();
  return fixture.componentInstance;
}

describe('ProjectCard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectCard],
      providers: [
        { provide: TODAY, useValue: () => new Date(2026, 9, 7) },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();
  });

  it('compte les tâches terminées et calcule le pourcentage', () => {
    const card = createCard(makeProject(['Terminé', 'Terminé', 'En attente', 'En attente', 'En cours']));
    expect(card.doneCount()).toBe(2);
    expect(card.progressPercent()).toBe(40);
  });

  it('gère un projet sans tâche sans diviser par zéro', () => {
    const card = createCard(makeProject([]));
    expect(card.doneCount()).toBe(0);
    expect(card.completionRate()).toBe(0);
  });

  it('choisit la couleur de la barre selon les seuils 34 % et 66 %', () => {
    expect(createCard(makeProject(['Terminé', 'En attente', 'En attente'])).barColor).toBe('#ef4444');
    expect(createCard(makeProject(['Terminé', 'Terminé', 'En attente', 'En attente'])).barColor).toBe('#f59e0b');
    expect(createCard(makeProject(['Terminé', 'Terminé', 'En attente'])).barColor).toBe('#22c55e');
  });

  it('ajoute projectId à l’événement remonté', () => {
    const card = createCard(makeProject(['En cours']));
    const received: ProjectTaskStatusChange[] = [];
    card.taskStatusChange.subscribe(change => received.push(change));
    card.onTaskStatusChange({ taskId: 1, status: 'Terminé' });
    expect(received).toEqual([{ projectId: 7, taskId: 1, status: 'Terminé' }]);
  });


  it('filtre les tâches affichées selon le statut', () => {
    const fixture = TestBed.createComponent(ProjectCard);
    fixture.componentRef.setInput('project', makeProject(['Terminé', 'En cours', 'En attente']));
    fixture.componentRef.setInput('statusFilter', 'En cours');
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredTasks().map(task => task.id)).toEqual([2]);
    fixture.componentRef.setInput('statusFilter', 'Tous');
    expect(fixture.componentInstance.filteredTasks().length).toBe(3);
  });

  it('ajoute projectId à l’événement de suppression', () => {
    const card = createCard(makeProject(['En cours']));
    const received: { projectId: number; taskId: number }[] = [];
    card.taskDelete.subscribe(change => received.push(change));
    card.onTaskDelete(1);
    expect(received).toEqual([{ projectId: 7, taskId: 1 }]);
  });

  it('affiche ☆ puis ★ après un clic sur le bouton favori', () => {
    const fixture = TestBed.createComponent(ProjectCard);
    fixture.componentRef.setInput('project', makeProject(['Terminé']));
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button[aria-label*="favoris"]') as HTMLButtonElement;
    expect(button.textContent).toContain('☆');
    button.click();
    fixture.detectChanges();
    expect(button.textContent).toContain('★');
  });
});
```

## src\app\features\projects\components\project-card\project-card.ts
```ts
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
```

## src\app\features\projects\components\project-list\project-list.css
```css
(empty file)
```

## src\app\features\projects\components\project-list\project-list.html
```html
<section class="container mx-auto p-6">
  <h1 class="mb-6 text-center text-3xl font-bold text-blue-600">TaskFlow</h1>

  <input type="text" placeholder="Rechercher un projet..." [(ngModel)]="searchTerm"
    class="mx-auto mb-6 block w-full max-w-md rounded border border-gray-300 bg-white px-4 py-2 shadow-sm focus:border-blue-500 focus:outline-none" />

  <div class="mb-6 flex justify-center gap-2">
    @for (filter of filters; track filter.value) {
    <button type="button" class="rounded-full border px-4 py-1 text-sm font-medium transition" [ngClass]="statusFilter() === filter.value
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'" (click)="statusFilter.set(filter.value)">
      {{ filter.label }}
    </button>
    }
  </div>

  @if (loading()) {
  <p class="text-center text-gray-500">Chargement...</p>
  } @else if (error()) {
  <p class="text-center text-red-600">{{ error() }}</p>
  } @else if (filteredProjects().length === 0) {
  <p class="text-center text-gray-500">Aucun projet trouvé.</p>
  }

  <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    @for (project of filteredProjects(); track project.id) {
    <app-project-card [project]="project" [statusFilter]="statusFilter()" (projectSelected)="onProjectSelected($event)"
      (taskStatusChange)="onTaskStatusChange($event)" (taskDelete)="onTaskDelete($event)"
      (projectDelete)="onProjectDelete($event)" />
    }
  </div>
</section>
```

## src\app\features\projects\components\project-list\project-list.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PROJECTS } from '../../data/projects.data';
import { ProjectList } from './project-list';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

describe('ProjectList', () => {
  let list: ProjectList;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectList],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    list = TestBed.createComponent(ProjectList).componentInstance;
    // The service now loads the data over HTTP: the test answers the request with the former data.
    TestBed.inject(HttpTestingController).expectOne('http://localhost:3000/projects').flush(PROJECTS);
  });

  it('met à jour la tâche sans modifier les objets d’origine', () => {
    const before = list.projects();
    const oldProject = before.find(project => project.id === 2)!;
    const oldTask = oldProject.tasks.find(task => task.id === 7)!;

    list.onTaskStatusChange({ projectId: 2, taskId: 7, status: 'Terminé' });

    const after = list.projects();
    const newProject = after.find(project => project.id === 2)!;
    expect(newProject.tasks.find(task => task.id === 7)!.status).toBe('Terminé');
    expect(newProject).not.toBe(oldProject);
    expect(oldTask.status).toBe('En cours');
    expect(after.find(project => project.id === 1)).toBe(before.find(project => project.id === 1));
    expect(PROJECTS[1].tasks.find(task => task.id === 7)!.status).toBe('En cours');
  });

  it('ne change rien si le projet n’existe pas', () => {
    const before = list.projects();
    list.onTaskStatusChange({ projectId: 99, taskId: 7, status: 'Terminé' });
    list.projects().forEach((project, index) => expect(project).toBe(before[index]));
  });


  it('supprime la tâche sans modifier les objets d’origine', () => {
    const before = list.projects();
    const oldProject = before.find(project => project.id === 2)!;
    list.onTaskDelete({ projectId: 2, taskId: 7 });
    const after = list.projects();
    expect(after.find(project => project.id === 2)!.tasks.some(task => task.id === 7)).toBe(false);
    expect(oldProject.tasks.some(task => task.id === 7)).toBe(true);
    expect(after.find(project => project.id === 1)).toBe(before.find(project => project.id === 1));
    expect(PROJECTS[1].tasks.length).toBe(4);
  });
});
```

## src\app\features\projects\components\project-list\project-list.ts
```ts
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
```

## src\app\features\projects\components\task-item\task-item.css
```css
(empty file)
```

## src\app\features\projects\components\task-item\task-item.html
```html
<article #overdue="appOverdue" class="rounded border-l-4 p-3" appHighlight appOverdue [dueDate]="task().dueDate"
  [done]="task().status === 'Terminé'" [ngClass]="overdue.isOverdue ? '' : statusClass()">
  <div class="flex items-start justify-between gap-3">
    <div>
      <p class="font-medium text-gray-900">{{ task().title }}</p>
      @if (task().description; as description) {
      <p class="text-xs text-gray-500" [appTooltip]="description">
        {{ description | truncate: 45 }}</p>
      }
      <p class="text-xs" [ngClass]="priorityClass()">
        Priorité :
        @switch (task().priority) {
        @case ('Haute') { ▲ Haute }
        @case ('Moyenne') { ● Moyenne }
        @default { ▼ Basse }
        }
      </p>
      <p class="text-xs text-gray-600">
        @if (task().dueDate; as due) {
        Échéance : {{ due | date: 'dd/MM/yyyy' }} ·
        @if (task().status === 'Terminé') {
        Terminée
        } @else {
        {{ due | deadline }}
        }
        } @else {
        Aucune échéance
        }
      </p>
      @if (showAssignee()) {
      <p class="text-xs text-gray-600">Assigné à : {{ assigneeName() }}</p>
      }
    </div>
    <span class="text-xs font-semibold text-gray-700">{{ task().status }}</span>
  </div>

  <div class="mt-2 h-1.5 w-full rounded-full bg-gray-200">
    <div class="h-1.5 rounded-full transition-all"
      [ngStyle]="{ width: progress() + '%', 'background-color': progressColor() }"></div>
  </div>

  <div class="mt-2 flex gap-2">
    @if (canChangeStatus()) {
    <button type="button" class="rounded bg-blue-600 px-2 py-1 text-xs font-medium text-white
                     transition hover:bg-blue-700" (click)="changeStatus()">
      Passer à « {{ next() }} »
    </button>
    }
    @if (canDelete()) {
    <button type="button" class="rounded bg-red-600 px-2 py-1 text-xs font-medium text-white
                     transition hover:bg-red-700" (click)="deleteTask()">
      Supprimer
    </button>
    }
  </div>
</article>
```

## src\app\features\projects\components\task-item\task-item.spec.ts
```ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TODAY } from '../../../../shared/tokens/today.token';
import { Task, TaskStatus } from '../../models/task.model';
import { TaskItem } from './task-item';

// "Today" is fixed to 7 October 2026 so that deadlines are predictable.
const baseTask: Task = {
  id: 3,
  title: 'Formulaire de contact',
  priority: 'Moyenne',
  status: 'En cours',
  assigneeId: 1,
  dueDate: '2026-10-02',
  description: 'Développer le formulaire de contact.'
};

describe('TaskItem', () => {
  let fixture: ComponentFixture<TaskItem>;

  const text = (): string =>
    (fixture.nativeElement.textContent ?? '').replace(/\s+/g, ' ');
  const article = (): HTMLElement => fixture.nativeElement.querySelector('article');

  function render(task: Task, inputs: Record<string, unknown> = {}): void {
    fixture.componentRef.setInput('task', task);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskItem],
      providers: [{ provide: TODAY, useValue: () => new Date(2026, 9, 7) }]
    }).compileComponents();
    fixture = TestBed.createComponent(TaskItem);
  });

  it('affiche le titre, la priorité et le statut', () => {
    render(baseTask);
    expect(text()).toContain('Formulaire de contact');
    expect(text()).toContain('● Moyenne');
    expect(text()).toContain('En cours');
  });

  it('affiche la description seulement si elle existe', () => {
    render(baseTask);
    expect(text()).toContain('Développer le formulaire');
    render({ ...baseTask, description: undefined });
    expect(text()).not.toContain('Développer le formulaire');
  });

  it('affiche le nom de l’assigné seulement si showAssignee est vrai', () => {
    render(baseTask, { assigneeName: 'Amira Ben Salah', showAssignee: true });
    expect(text()).toContain('Assigné à : Amira Ben Salah');
    render(baseTask, { showAssignee: false });
    expect(text()).not.toContain('Assigné à');
  });

  it('signale en retard une tâche non terminée dont l’échéance est passée', () => {
    render(baseTask);
    expect(article().classList.contains('border-red-500')).toBe(true);
    expect(text()).toContain('En retard de 5 jours');
  });

  it('ne signale pas en retard une tâche terminée', () => {
    render({ ...baseTask, status: 'Terminé' });
    expect(article().classList.contains('border-red-500')).toBe(false);
    expect(text()).toContain('Terminée');
    expect(text()).not.toContain('En retard');
  });

  it('émet le nouveau statut quand on clique sur le bouton', () => {
    render(baseTask);
    const emitted: TaskStatus[] = [];
    fixture.componentInstance.taskStatusChange.subscribe(status => emitted.push(status));
    fixture.nativeElement.querySelector('button').click();
    expect(emitted).toEqual(['Terminé']);
  });

  it('cache le bouton quand canChangeStatus est faux', () => {
    render(baseTask, { canChangeStatus: false, canDelete: false });
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('remplit la barre selon le statut', () => {
    const expected: [TaskStatus, string][] = [
      ['En attente', '0%'], ['En cours', '50%'], ['Terminé', '100%']
    ];
    for (const [status, width] of expected) {
      render({ ...baseTask, status });
      expect(fixture.nativeElement.querySelector('.transition-all').style.width).toBe(width);
    }
  });

  
  it('émet taskDelete au clic sur Supprimer', () => {
    render(baseTask);
    let count = 0;
    fixture.componentInstance.taskDelete.subscribe(() => count++);
    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[buttons.length - 1].click();
    expect(count).toBe(1);
  });

  it('cache le bouton Supprimer quand canDelete est faux', () => {
    render(baseTask, { canDelete: false });
    expect(text()).not.toContain('Supprimer');
  });
});
```

## src\app\features\projects\components\task-item\task-item.ts
```ts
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
```

## src\app\features\projects\components\task-list\task-list.css
```css
(empty file)
```

## src\app\features\projects\components\task-list\task-list.html
```html
<ul class="space-y-2">
  @for (task of tasks(); track task.id) {
    <li>
        <app-task-item
        [task]="task"
        [showAssignee]="showAssignee()"
        [canChangeStatus]="canChangeStatus()"
        [canDelete]="canDelete()"
        [assigneeName]="assigneeName(task.assigneeId)"
        (taskStatusChange)="onTaskStatusChange(task.id, $event)"
        (taskDelete)="onTaskDelete(task.id)" />
    </li>
  } @empty {
    <li class="text-sm italic text-gray-500">Aucune tâche</li>
  }
</ul>
```

## src\app\features\projects\components\task-list\task-list.ts
```ts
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
```

## src\app\features\projects\data\projects.data.ts
```ts
import { Project } from '../models/project.model';

export const PROJECTS: Project[] = [
  {
    id: 1, name: 'Refonte du site web',
    description: 'Nouvelle identité visuelle et nouvelle navigation.',
    status: 'En cours',
    startDate: '2026-09-01',
    budget: 15000,
    tasks: [
      { id: 1, title: 'Maquettes de l’accueil', priority: 'Haute', status: 'Terminé', assigneeId: 1,
        dueDate: '2026-09-10',
        description: 'Créer les maquettes haute fidélité de la page d’accueil pour validation par le client avant l’intégration.' },
      { id: 2, title: 'Intégration du header', priority: 'Moyenne', status: 'Terminé', assigneeId: 1,
        dueDate: '2026-09-20' },
      { id: 3, title: 'Formulaire de contact', priority: 'Moyenne', status: 'En cours', assigneeId: 1,
        dueDate: '2026-10-02',
        description: 'Développer le formulaire de contact avec validation des champs et envoi de la demande vers l’équipe support.' },
      { id: 4, title: 'Optimisation des images', priority: 'Basse', status: 'En attente', assigneeId: 1,
        dueDate: '2026-10-30' },
      { id: 5, title: 'Tests responsive', priority: 'Haute', status: 'En attente', assigneeId: 3,
        dueDate: '2026-11-15',
        description: 'Tester l’affichage sur mobile et tablette.' },
    ],
  },
  {
    id: 2, name: 'Application mobile', description: 'Version mobile de TaskFlow.',
    status: 'En attente',
    startDate: '2026-09-15',
    budget: 18000,
    tasks: [
      { id: 6, title: 'Choix de la stack', priority: 'Haute', status: 'Terminé', assigneeId: 1,
        dueDate: '2026-09-15' },
      { id: 7, title: 'Authentification', priority: 'Haute', status: 'En cours', assigneeId: 2,
        dueDate: '2026-10-25',
        description: 'Mettre en place l’authentification des utilisateurs sur l’application mobile avec gestion de la session.' },
      { id: 8, title: 'Écran de profil', priority: 'Moyenne', status: 'En attente', assigneeId: 1,
        dueDate: '2026-10-01' },
      { id: 9, title: 'Notifications push', priority: 'Basse', status: 'En attente' }, // non assignée, sans échéance
    ],
  },
  {
    id: 3, name: 'Migration base de données',
    description: 'Passage vers un nouveau serveur.',
    status: 'En cours',
    startDate: '2026-10-01',
    budget: 12000,
    tasks: [
      { id: 10, title: 'Audit du schéma', priority: 'Haute', status: 'Terminé', assigneeId: 2,
        dueDate: '2026-09-05' },
      { id: 11, title: 'Script de migration', priority: 'Haute', status: 'Terminé', assigneeId: 2,
        dueDate: '2026-09-25' },
      { id: 12, title: 'Validation des données', priority: 'Moyenne', status: 'En cours', assigneeId: 3,
        dueDate: '2026-10-20',
        description: 'Vérifier la cohérence des données migrées en comparant les volumes et les contenus avec l’ancien serveur.' },
    ],
  },
  {
    id: 4, name: 'Documentation technique', description: 'Guide développeur.',
    status: 'En attente',
    startDate: '2026-11-01',
    budget: 5000,
    tasks: [], // projet sans tâche
  },
];
```

## src\app\features\projects\models\project.model.ts
```ts
import { Task } from './task.model';

export type ProjectStatus = 'En attente' | 'En cours' | 'Terminé';

export interface Project {
  id: number;
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string;
  budget: number;
  tasks: Task[];
}
```

## src\app\features\projects\models\task.model.ts
```ts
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
```

## src\app\features\projects\utils\task-status.utils.spec.ts
```ts
import { describe, expect, it } from 'vitest';
import { nextStatus } from './task-status.utils';

describe('nextStatus', () => {
  it('passe de En attente à En cours', () => {
    expect(nextStatus('En attente')).toBe('En cours');
  });

  it('passe de En cours à Terminé', () => {
    expect(nextStatus('En cours')).toBe('Terminé');
  });

  it('revient de Terminé à En attente', () => {
    expect(nextStatus('Terminé')).toBe('En attente');
  });

  it('revient au statut de départ après trois appels', () => {
    expect(nextStatus(nextStatus(nextStatus('En attente')))).toBe('En attente');
  });
});
```

## src\app\features\projects\utils\task-status.utils.ts
```ts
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
```

## src\app\features\users\components\user-card\user-card.css
```css
(empty file)
```

## src\app\features\users\components\user-card\user-card.html
```html
<article class="rounded-lg bg-white p-6 shadow-lg" appHighlight="#e0f2fe" [class.opacity-70]="!user().active">
  <div class="flex items-start justify-between gap-3">
    <div class="flex items-center gap-3">
      <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
        [ngStyle]="{ 'background-color': roleColors[user().role] }">
        {{ user().name | initials }}
      </span>
      <div>
        <h2 class="text-xl font-semibold text-gray-900">{{ user().name | titlecase }}</h2>
        <p class="text-sm text-gray-500">{{ user().email | lowercase }}</p>
        <p class="text-sm font-medium text-blue-600">{{ user().role }}</p>
      </div>
    </div>
    <span class="rounded-full px-3 py-1 text-xs font-semibold"
      [ngClass]="{ 'bg-green-100 text-green-800': user().active, 'bg-gray-200 text-gray-600': !user().active }">
      {{user().active ? 'Actif' : 'Inactif' }}
    </span>
  </div>

  <div class="mt-4 grid grid-cols-3 gap-2 text-center">
    <div class="rounded bg-yellow-50 p-2">
      <p class="text-lg font-bold text-yellow-700">{{ todoCount() }}</p>
      <p class="text-xs text-gray-600">À faire</p>
    </div>
    <div class="rounded bg-blue-50 p-2">
      <p class="text-lg font-bold text-blue-700">{{ inProgressCount() }}</p>
      <p class="text-xs text-gray-600">En cours</p>
    </div>
    <div class="rounded bg-green-50 p-2">
      <p class="text-lg font-bold text-green-700">{{ doneCount() }}</p>
      <p class="text-xs text-gray-600">Terminées</p>
    </div>
  </div>

  @for (group of groups(); track group.project.id) {
  <app-user-project-group [projectName]="group.project.name" [tasks]="group.tasks" />
  } @empty {
  <div class="mt-4">
    <app-empty-state message="Aucune tâche assignée" icon="✅" />
  </div>
  }
</article>
```

## src\app\features\users\components\user-card\user-card.ts
```ts
import { Component, computed, input } from '@angular/core';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { Project } from '../../../projects/models/project.model';
import { User, UserRole } from '../../models/user.model';
import { UserProjectGroup } from '../user-project-group/user-project-group';
import { LowerCasePipe, NgClass, NgStyle, TitleCasePipe } from '@angular/common';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';

@Component({
  selector: 'app-user-card',
  imports: [UserProjectGroup, EmptyState, TitleCasePipe, LowerCasePipe, InitialsPipe, NgClass, NgStyle, HighlightDirective], templateUrl: './user-card.html',
  styleUrl: './user-card.css'
})
export class UserCard {
  user = input.required<User>();
  projects = input.required<Project[]>();

  readonly roleColors: Record<UserRole, string> = {
    'Développeur': '#2563eb',
    'Designer': '#db2777',
    'Chef de projet': '#7c3aed',
    'Testeur': '#059669'
  };

  groups = computed(() =>
    this.projects()
      .map(project => ({
        project,
        tasks: project.tasks.filter(task => task.assigneeId === this.user().id)
      }))
      .filter(group => group.tasks.length > 0)
  );

  private readonly allTasks = computed(() => this.groups().flatMap(group => group.tasks));

  todoCount = computed(() => this.allTasks().filter(t => t.status === 'En attente').length);
  inProgressCount = computed(() => this.allTasks().filter(t => t.status === 'En cours').length);
  doneCount = computed(() => this.allTasks().filter(t => t.status === 'Terminé').length);

}
```

## src\app\features\users\components\user-list\user-list.css
```css
(empty file)
```

## src\app\features\users\components\user-list\user-list.html
```html
<section class="container mx-auto p-6">
  <h1 class="mb-6 text-center text-3xl font-bold text-blue-600">Utilisateurs</h1>

  <input type="text" placeholder="Rechercher un utilisateur..." [(ngModel)]="searchTerm" class="mx-auto mb-6 block w-full max-w-md rounded border border-gray-300
    bg-white px-4 py-2 shadow-sm focus:border-blue-500 focus:outline-none" />

  @if (loading()) {
  <p class="text-center text-gray-500">Chargement...</p>
  } @else if (error()) {
  <p class="text-center text-red-600">{{ error() }}</p>
  } @else if (filteredUsers().length === 0) {
  <app-empty-state message="Aucun utilisateur trouvé." icon="🔍" />
  }

  <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    @for (user of filteredUsers(); track user.id) {
    <app-user-card [user]="user" [projects]="projects()" />
    }
  </div>
</section>
```

## src\app\features\users\components\user-list\user-list.ts
```ts
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { UserCard } from '../user-card/user-card';

@Component({
  selector: 'app-user-list',
  imports: [FormsModule, UserCard, EmptyState],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css'
})
export class UserList {
  private readonly userService = inject(UserService);
  private readonly projectService = inject(ProjectService);

  // Both lists are read from the services' shared signals.
  users = this.userService.users;
  projects = this.projectService.projects;
  searchTerm = signal('');

  // Each service has its own loading / error signals.
  loading = computed(() => this.userService.loading() || this.projectService.loading());
  error = computed(() => this.userService.error() ?? this.projectService.error());

  filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.users().filter(user => user.name.toLowerCase().includes(term));
  });

  constructor() {
    this.userService.getUsers().subscribe();
    this.projectService.getProjects().subscribe();
  }
}
```

## src\app\features\users\components\user-project-group\user-project-group.css
```css
(empty file)
```

## src\app\features\users\components\user-project-group\user-project-group.html
```html
<div class="mt-4">
  <h4 class="mb-2 flex items-center justify-between text-sm font-semibold text-gray-700">
    <span>{{ projectName() }}</span>
    <span class="rounded-full bg-gray-200 px-2 py-0.5 text-xs">
      {{ tasks().length }} tâche(s)
    </span>
  </h4>
  <app-task-list [tasks]="tasks()" [showAssignee]="false" [canChangeStatus]="false" [canDelete]="false" />
</div>
```

## src\app\features\users\components\user-project-group\user-project-group.ts
```ts
import { Component, input } from '@angular/core';
import { TaskList } from '../../../projects/components/task-list/task-list';
import { Task } from '../../../projects/models/task.model';

@Component({
  selector: 'app-user-project-group',
  imports: [TaskList],
  templateUrl: './user-project-group.html',
  styleUrl: './user-project-group.css'
})
export class UserProjectGroup {
  projectName = input.required<string>();
  tasks = input.required<Task[]>();
}
```

## src\app\features\users\data\users.data.ts
```ts
import { User } from '../models/user.model';

export const USERS: User[] = [
  { id: 1, name: 'Amira Ben Salah', email: 'amira@taskflow.tn', role: 'Développeur', active: true },
  { id: 2, name: 'Youssef Trabelsi', email: 'youssef@taskflow.tn', role: 'Chef de projet', active: true },
  { id: 3, name: 'Sarra Gharbi', email: 'sarra@taskflow.tn', role: 'Designer', active: false },
  { id: 4, name: 'Karim Mansour', email: 'karim@taskflow.tn', role: 'Testeur', active: true },
];
```

## src\app\features\users\models\user.model.ts
```ts
export type UserRole = 'Développeur' | 'Designer' | 'Chef de projet' | 'Testeur';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
}
```

## src\app\shared\components\empty-state\empty-state.css
```css
(empty file)
```

## src\app\shared\components\empty-state\empty-state.html
```html
<div class="rounded-lg border border-dashed border-gray-300 bg-white p-6 text-center text-gray-500">
  <p class="text-3xl">{{ icon() }}</p>
  <p class="mt-2 text-sm">{{ message() }}</p>
</div>
```

## src\app\shared\components\empty-state\empty-state.ts
```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  imports: [],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css'
})
export class EmptyState {
  message = input.required<string>();
  icon = input('📭');
}
```

## src\app\shared\components\header\header.css
```css
(empty file)
```

## src\app\shared\components\header\header.html
```html
<header class="flex justify-end px-6 pt-4">
  <span class="rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold text-yellow-800">★ Favoris ({{ count() }})</span>
</header>
```

## src\app\shared\components\header\header.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { FavoritesService } from '../../../core/services/favorites.service';
import { Header } from './header';

describe('Header', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Header] });
  });

  it('affiche le nombre de favoris et se met à jour', () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Favoris (0)');
    TestBed.inject(FavoritesService).toggle(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Favoris (1)');
  });
});
```

## src\app\shared\components\header\header.ts
```ts
import { Component, inject } from '@angular/core';
import { FavoritesService } from '../../../core/services/favorites.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {
  private readonly favorites = inject(FavoritesService);

  // The header reads the shared signal itself: no parent passes it down.
  count = this.favorites.count;
}
```

## src\app\shared\components\view-toggle\view-toggle.css
```css
(empty file)
```

## src\app\shared\components\view-toggle\view-toggle.html
```html
<div class="inline-flex overflow-hidden rounded-lg border border-gray-300 shadow-sm" role="group">
  <button type="button" class="px-4 py-2 text-sm font-medium transition"
          [class]="buttonClass('tasks')" (click)="select('tasks')">
    Par tâche
  </button>
  <button type="button" class="px-4 py-2 text-sm font-medium transition"
          [class]="buttonClass('users')" (click)="select('users')">
    Par user
  </button>
</div>
```

## src\app\shared\components\view-toggle\view-toggle.ts
```ts
import { Component, input, output } from '@angular/core';

export type ViewMode = 'tasks' | 'users';

@Component({
  selector: 'app-view-toggle',
  imports: [],
  templateUrl: './view-toggle.html',
  styleUrl: './view-toggle.css'
})
export class ViewToggle {
  view = input.required<ViewMode>();
  viewChange = output<ViewMode>();

  select(mode: ViewMode): void {
    this.viewChange.emit(mode);
  }

  buttonClass(mode: ViewMode): string {
    return this.view() === mode
      ? 'bg-blue-600 text-white'
      : 'bg-white text-gray-700 hover:bg-gray-100';
  }
}
```

## src\app\shared\directives\highlight.directive.spec.ts
```ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HighlightDirective } from './highlight.directive';

@Component({
  imports: [HighlightDirective],
  template: `
    <div id="bare" appHighlight></div>
    <div id="custom" appHighlight="#e0f2fe"></div>
  `,
})
class HostComponent {}

// Test DOMs may rewrite #hex colours (for example to rgb(...)), so we compare normalised values.
function normalize(color: string): string {
  const probe = document.createElement('div');
  probe.style.backgroundColor = color;
  return probe.style.backgroundColor;
}

describe('HighlightDirective', () => {
  let bare: HTMLElement;
  let custom: HTMLElement;

  beforeEach(() => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    bare = root.querySelector('#bare') as HTMLElement;
    custom = root.querySelector('#custom') as HTMLElement;
  });

  it('uses light yellow by default, even as a bare attribute', () => {
    bare.dispatchEvent(new Event('mouseenter'));
    expect(bare.style.backgroundColor).toBe(normalize('#fef9c3'));
  });

  it('uses the colour given as a value', () => {
    custom.dispatchEvent(new Event('mouseenter'));
    expect(custom.style.backgroundColor).toBe(normalize('#e0f2fe'));
  });

  it('brings the original colour back on leave', () => {
    custom.style.backgroundColor = 'rgb(1, 2, 3)';
    custom.dispatchEvent(new Event('mouseenter'));
    custom.dispatchEvent(new Event('mouseleave'));
    expect(custom.style.backgroundColor).toBe('rgb(1, 2, 3)');

    bare.dispatchEvent(new Event('mouseenter'));
    bare.dispatchEvent(new Event('mouseleave'));
    expect(bare.style.backgroundColor).toBe('');
  });
});
```

## src\app\shared\directives\highlight.directive.ts
```ts
import { Directive, ElementRef, HostListener, inject, input, Renderer2 } from '@angular/core';

const DEFAULT_COLOR = '#fef9c3';

@Directive({ selector: '[appHighlight]' })
export class HighlightDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private original = '';

  // Used as a bare attribute (appHighlight), the value is '' : we fall back to the default.
  appHighlight = input<string>(DEFAULT_COLOR);

  @HostListener('mouseenter')
  onEnter(): void {
    this.original = this.host.nativeElement.style.backgroundColor;
    this.renderer.setStyle(
      this.host.nativeElement,
      'backgroundColor',
      this.appHighlight() || DEFAULT_COLOR
    );
  }

  @HostListener('mouseleave')
  onLeave(): void {
    this.renderer.setStyle(this.host.nativeElement, 'backgroundColor', this.original);
  }
}
```

## src\app\shared\directives\overdue.directive.spec.ts
```ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TODAY } from '../tokens/today.token';
import { OverdueDirective } from './overdue.directive';

@Component({
  imports: [OverdueDirective],
  template: `<div id="row" appOverdue [dueDate]="dueDate" [done]="done"></div>`,
})
class HostComponent {
  dueDate: string | undefined;
  done = false;
}

describe('OverdueDirective (today = 2026-10-07)', () => {
  function render(dueDate: string | undefined, done: boolean): HTMLElement {
    TestBed.configureTestingModule({
      providers: [{ provide: TODAY, useValue: () => new Date(2026, 9, 7) }],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.dueDate = dueDate;
    fixture.componentInstance.done = done;
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('#row') as HTMLElement;
  }

  it('flags a late unfinished task', () => {
    const row = render('2026-10-02', false);
    expect(row.classList.contains('border-red-500')).toBe(true);
    expect(row.classList.contains('bg-red-50')).toBe(true);
  });

  it('does not flag a late finished task', () => {
    const row = render('2026-09-10', true);
    expect(row.classList.contains('border-red-500')).toBe(false);
    expect(row.classList.contains('bg-red-50')).toBe(false);
  });

  it('does nothing without a date', () => {
    const row = render(undefined, false);
    expect(row.classList.contains('border-red-500')).toBe(false);
  });

  it('does not flag a future task', () => {
    const row = render('2026-10-30', false);
    expect(row.classList.contains('border-red-500')).toBe(false);
  });

  it('does not flag a task due today', () => {
    const row = render('2026-10-07', false);
    expect(row.classList.contains('border-red-500')).toBe(false);
  });
});
```

## src\app\shared\directives\overdue.directive.ts
```ts
import { Directive, HostBinding, inject, input } from '@angular/core';
import { TODAY } from '../tokens/today.token';
import { daysUntil } from '../utils/date.utils';

@Directive({ selector: '[appOverdue]', exportAs: 'appOverdue' })
export class OverdueDirective {
  private readonly today = inject(TODAY);

  dueDate = input<string | null | undefined>();
  done = input(false);

  get isOverdue(): boolean {
    if (this.done()) {
      return false;
    }
    const days = daysUntil(this.dueDate(), this.today());
    return days !== null && days < 0;
  }

  @HostBinding('class')
  get hostClass(): string {
    return this.isOverdue ? 'border-red-500 bg-red-50' : '';
  }
}
```

## src\app\shared\directives\tooltip.directive.spec.ts
```ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TooltipDirective } from './tooltip.directive';

@Component({
  imports: [TooltipDirective],
  template: `<p id="target" [appTooltip]="text">Texte court</p>`,
})
class HostComponent {
  text = 'Description complète';
}

describe('TooltipDirective', () => {
  let target: HTMLElement;

  function setup(text?: string): void {
    const fixture = TestBed.createComponent(HostComponent);
    if (text !== undefined) {
      fixture.componentInstance.text = text;
    }
    fixture.detectChanges();
    target = fixture.nativeElement.querySelector('#target') as HTMLElement;
  }

  it('creates a span under the element on mouseenter', () => {
    setup();
    target.dispatchEvent(new Event('mouseenter'));
    const bubble = target.querySelector('span');
    expect(bubble?.textContent).toBe('Description complète');
    expect(bubble?.parentElement).toBe(target);
  });

  it('removes the span on mouseleave', () => {
    setup();
    target.dispatchEvent(new Event('mouseenter'));
    target.dispatchEvent(new Event('mouseleave'));
    expect(target.querySelector('span')).toBeNull();
  });

  it('shows HTML as plain text (no innerHTML)', () => {
    setup('<b>danger</b>');
    target.dispatchEvent(new Event('mouseenter'));
    expect(target.querySelector('b')).toBeNull();
    expect(target.querySelector('span')?.textContent).toBe('<b>danger</b>');
  });
});
```

## src\app\shared\directives\tooltip.directive.ts
```ts
import {
  Directive, ElementRef, HostListener, inject, input, OnDestroy, OnInit, Renderer2
} from '@angular/core';

@Directive({ selector: '[appTooltip]' })
export class TooltipDirective implements OnInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private bubble: HTMLElement | null = null;

  appTooltip = input<string>('');

  ngOnInit(): void {
    // The bubble is placed under the host, so the host must be a positioning context.
    this.renderer.addClass(this.host.nativeElement, 'relative');
  }

  @HostListener('mouseenter')
  show(): void {
    const text = this.appTooltip();
    if (!text || this.bubble) {
      return;
    }
    const bubble = this.renderer.createElement('span') as HTMLElement;
    this.renderer.appendChild(bubble, this.renderer.createText(text));
    const classes = [
      'absolute', 'left-0', 'top-full', 'z-10', 'mt-1', 'w-max', 'max-w-xs',
      'rounded', 'bg-gray-900', 'px-2', 'py-1', 'text-xs', 'text-white', 'shadow-lg'
    ];
    for (const cssClass of classes) {
      this.renderer.addClass(bubble, cssClass);
    }
    this.renderer.appendChild(this.host.nativeElement, bubble);
    this.bubble = bubble;
  }

  @HostListener('mouseleave')
  hide(): void {
    if (this.bubble) {
      this.renderer.removeChild(this.host.nativeElement, this.bubble);
      this.bubble = null;
    }
  }

  ngOnDestroy(): void {
    this.hide();
  }
}
```

## src\app\shared\pipes\deadline.pipe.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { TODAY } from '../tokens/today.token';
import { DeadlinePipe } from './deadline.pipe';

describe('DeadlinePipe (today = 2026-10-07)', () => {
  let pipe: DeadlinePipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: TODAY, useValue: () => new Date(2026, 9, 7) }],
    });
    pipe = TestBed.runInInjectionContext(() => new DeadlinePipe());
  });

  it('handles absent dates', () => {
    expect(pipe.transform(undefined)).toBe('Pas d’échéance');
    expect(pipe.transform(null)).toBe('Pas d’échéance');
    expect(pipe.transform('')).toBe('Pas d’échéance');
  });

  it('today and tomorrow', () => {
    expect(pipe.transform('2026-10-07')).toBe('Aujourd’hui');
    expect(pipe.transform('2026-10-08')).toBe('Demain');
  });

  it('future dates', () => {
    expect(pipe.transform('2026-10-09')).toBe('Dans 2 jours');
    expect(pipe.transform('2026-10-30')).toBe('Dans 23 jours');
  });

  it('late dates: singular and plural', () => {
    expect(pipe.transform('2026-10-06')).toBe('En retard de 1 jour');
    expect(pipe.transform('2026-10-02')).toBe('En retard de 5 jours');
  });
});
```

## src\app\shared\pipes\deadline.pipe.ts
```ts
import { inject, Pipe, PipeTransform } from '@angular/core';
import { TODAY } from '../tokens/today.token';
import { daysUntil } from '../utils/date.utils';

@Pipe({ name: 'deadline' })
export class DeadlinePipe implements PipeTransform {
  private readonly today = inject(TODAY);

  transform(value: string | null | undefined): string {
    const days = daysUntil(value, this.today());
    if (days === null) {
      return 'Pas d’échéance';
    }
    if (days === 0) {
      return 'Aujourd’hui';
    }
    if (days === 1) {
      return 'Demain';
    }
    if (days > 1) {
      return `Dans ${days} jours`;
    }
    const late = -days;
    return `En retard de ${late} ${late === 1 ? 'jour' : 'jours'}`;
  }
}
```

## src\app\shared\pipes\initials.pipe.spec.ts
```ts
import { InitialsPipe } from './initials.pipe';

describe('InitialsPipe', () => {
  const pipe = new InitialsPipe();

  it('returns the first two initials', () => {
    expect(pipe.transform('Amira Ben Salah')).toBe('AB');
  });

  it('works with one word', () => {
    expect(pipe.transform('karim')).toBe('K');
  });

  it('returns ? for absent values', () => {
    expect(pipe.transform(undefined)).toBe('?');
    expect(pipe.transform(null)).toBe('?');
    expect(pipe.transform('')).toBe('?');
    expect(pipe.transform('   ')).toBe('?');
  });

  it('ignores extra spaces', () => {
    expect(pipe.transform('  amira   ben ')).toBe('AB');
  });
});
```

## src\app\shared\pipes\initials.pipe.ts
```ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value || !value.trim()) {
      return '?';
    }
    return value
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word[0])
      .join('')
      .toUpperCase();
  }
}
```

## src\app\shared\pipes\truncate.pipe.spec.ts
```ts
import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('returns an empty string for absent values', () => {
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform('')).toBe('');
  });

  it('keeps a short text unchanged', () => {
    expect(pipe.transform('Bonjour', 50)).toBe('Bonjour');
  });

  it('keeps a text exactly at the limit', () => {
    expect(pipe.transform('abcde', 5)).toBe('abcde');
  });

  it('cuts a text one character over the limit', () => {
    expect(pipe.transform('abcdef', 5)).toBe('abcde…');
  });

  it('removes trailing spaces before the suffix', () => {
    expect(pipe.transform('abcd efgh', 5)).toBe('abcd…');
  });

  it('uses a custom suffix', () => {
    expect(pipe.transform('abcdefgh', 5, '...')).toBe('abcde...');
  });

  it('uses 50 characters by default', () => {
    expect(pipe.transform('x'.repeat(51))).toBe('x'.repeat(50) + '…');
  });

  it('task 5 description (42 characters): cut at 40, kept at 45', () => {
    const text = 'Tester l’affichage sur mobile et tablette.';
    expect(text.length).toBe(42);
    expect(pipe.transform(text, 40)).not.toBe(text);
    expect(pipe.transform(text, 45)).toBe(text);
  });
});
```

## src\app\shared\pipes\truncate.pipe.ts
```ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit = 50, suffix = '…'): string {
    if (!value) {
      return '';
    }
    if (value.length <= limit) {
      return value;
    }
    return value.slice(0, limit).trimEnd() + suffix;
  }
}
```

## src\app\shared\tokens\today.token.ts
```ts
import { InjectionToken } from '@angular/core';

// Returns "today". By default the real date; tests can override it.
export const TODAY = new InjectionToken<() => Date>('TODAY', {
  providedIn: 'root',
  factory: () => () => new Date(),
});
```

## src\app\shared\utils\date.utils.ts
```ts
const DAY_MS = 24 * 60 * 60 * 1000;

// Days between today and dueDate ('YYYY-MM-DD'). Negative = late. null = no valid date.
export function daysUntil(dueDate: string | null | undefined, today: Date): number | null {
  if (!dueDate) {
    return null;
  }
  const [year, month, day] = dueDate.split('-').map(Number);
  const due = new Date(year, month - 1, day);
  if (Number.isNaN(due.getTime())) {
    return null;
  }
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((due.getTime() - start.getTime()) / DAY_MS);
}
```

## src\styles.css
```css
@import 'tailwindcss';
```
