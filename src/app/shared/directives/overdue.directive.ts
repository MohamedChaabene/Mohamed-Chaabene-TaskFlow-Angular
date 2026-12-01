import { Directive, HostBinding, inject, input } from '@angular/core';
import { TODAY } from '../tokens/today.token';
import { daysUntil } from '../utils/date.utils';

@Directive({ selector: '[appOverdue]', exportAs: 'appOverdue' })
export class OverdueDirective {
  private readonly today = inject(TODAY);

  dueDate = input<string | null | undefined>();
  done = input(false);

  get isOverdue(): boolean {
    if (this.done()) {
      return false;
    }
    const days = daysUntil(this.dueDate(), this.today());
    return days !== null && days < 0;
  }

  @HostBinding('class')
  get hostClass(): string {
    return this.isOverdue ? 'border-red-500 bg-red-50' : '';
  }
}