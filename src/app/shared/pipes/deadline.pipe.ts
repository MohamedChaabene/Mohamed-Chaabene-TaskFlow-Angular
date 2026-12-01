import { inject, Pipe, PipeTransform } from '@angular/core';
import { TODAY } from '../tokens/today.token';
import { daysUntil } from '../utils/date.utils';

@Pipe({ name: 'deadline' })
export class DeadlinePipe implements PipeTransform {
  private readonly today = inject(TODAY);

  transform(value: string | null | undefined): string {
    const days = daysUntil(value, this.today());
    if (days === null) {
      return 'Pas d’échéance';
    }
    if (days === 0) {
      return 'Aujourd’hui';
    }
    if (days === 1) {
      return 'Demain';
    }
    if (days > 1) {
      return `Dans ${days} jours`;
    }
    const late = -days;
    return `En retard de ${late} ${late === 1 ? 'jour' : 'jours'}`;
  }
}