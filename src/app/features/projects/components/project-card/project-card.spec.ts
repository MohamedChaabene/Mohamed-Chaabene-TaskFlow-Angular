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