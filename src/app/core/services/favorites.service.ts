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