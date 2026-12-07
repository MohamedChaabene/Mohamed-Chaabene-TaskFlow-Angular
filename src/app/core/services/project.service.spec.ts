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