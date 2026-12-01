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