import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TODAY } from '../tokens/today.token';
import { OverdueDirective } from './overdue.directive';

@Component({
  imports: [OverdueDirective],
  template: `<div id="row" appOverdue [dueDate]="dueDate" [done]="done"></div>`,
})
class HostComponent {
  dueDate: string | undefined;
  done = false;
}

describe('OverdueDirective (today = 2026-10-07)', () => {
  function render(dueDate: string | undefined, done: boolean): HTMLElement {
    TestBed.configureTestingModule({
      providers: [{ provide: TODAY, useValue: () => new Date(2026, 9, 7) }],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.dueDate = dueDate;
    fixture.componentInstance.done = done;
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('#row') as HTMLElement;
  }

  it('flags a late unfinished task', () => {
    const row = render('2026-10-02', false);
    expect(row.classList.contains('border-red-500')).toBe(true);
    expect(row.classList.contains('bg-red-50')).toBe(true);
  });

  it('does not flag a late finished task', () => {
    const row = render('2026-09-10', true);
    expect(row.classList.contains('border-red-500')).toBe(false);
    expect(row.classList.contains('bg-red-50')).toBe(false);
  });

  it('does nothing without a date', () => {
    const row = render(undefined, false);
    expect(row.classList.contains('border-red-500')).toBe(false);
  });

  it('does not flag a future task', () => {
    const row = render('2026-10-30', false);
    expect(row.classList.contains('border-red-500')).toBe(false);
  });

  it('does not flag a task due today', () => {
    const row = render('2026-10-07', false);
    expect(row.classList.contains('border-red-500')).toBe(false);
  });
});