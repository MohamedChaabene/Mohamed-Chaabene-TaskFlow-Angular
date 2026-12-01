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