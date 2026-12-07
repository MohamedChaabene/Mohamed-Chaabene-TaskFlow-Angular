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