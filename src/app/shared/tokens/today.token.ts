import { InjectionToken } from '@angular/core';

// Returns "today". By default the real date; tests can override it.
export const TODAY = new InjectionToken<() => Date>('TODAY', {
  providedIn: 'root',
  factory: () => () => new Date(),
});