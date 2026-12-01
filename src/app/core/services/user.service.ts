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