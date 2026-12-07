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