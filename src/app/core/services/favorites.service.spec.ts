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