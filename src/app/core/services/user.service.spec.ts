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