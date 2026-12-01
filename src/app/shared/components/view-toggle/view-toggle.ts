import { Component, input, output } from '@angular/core';

export type ViewMode = 'tasks' | 'users';

@Component({
  selector: 'app-view-toggle',
  imports: [],
  templateUrl: './view-toggle.html',
  styleUrl: './view-toggle.css'
})
export class ViewToggle {
  view = input.required<ViewMode>();
  viewChange = output<ViewMode>();

  select(mode: ViewMode): void {
    this.viewChange.emit(mode);
  }

  buttonClass(mode: ViewMode): string {
    return this.view() === mode
      ? 'bg-blue-600 text-white'
      : 'bg-white text-gray-700 hover:bg-gray-100';
  }
}