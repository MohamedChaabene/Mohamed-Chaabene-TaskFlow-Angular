import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TooltipDirective } from './tooltip.directive';

@Component({
  imports: [TooltipDirective],
  template: `<p id="target" [appTooltip]="text">Texte court</p>`,
})
class HostComponent {
  text = 'Description complète';
}

describe('TooltipDirective', () => {
  let target: HTMLElement;

  function setup(text?: string): void {
    const fixture = TestBed.createComponent(HostComponent);
    if (text !== undefined) {
      fixture.componentInstance.text = text;
    }
    fixture.detectChanges();
    target = fixture.nativeElement.querySelector('#target') as HTMLElement;
  }

  it('creates a span under the element on mouseenter', () => {
    setup();
    target.dispatchEvent(new Event('mouseenter'));
    const bubble = target.querySelector('span');
    expect(bubble?.textContent).toBe('Description complète');
    expect(bubble?.parentElement).toBe(target);
  });

  it('removes the span on mouseleave', () => {
    setup();
    target.dispatchEvent(new Event('mouseenter'));
    target.dispatchEvent(new Event('mouseleave'));
    expect(target.querySelector('span')).toBeNull();
  });

  it('shows HTML as plain text (no innerHTML)', () => {
    setup('<b>danger</b>');
    target.dispatchEvent(new Event('mouseenter'));
    expect(target.querySelector('b')).toBeNull();
    expect(target.querySelector('span')?.textContent).toBe('<b>danger</b>');
  });
});