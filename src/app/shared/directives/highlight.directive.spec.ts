import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HighlightDirective } from './highlight.directive';

@Component({
  imports: [HighlightDirective],
  template: `
    <div id="bare" appHighlight></div>
    <div id="custom" appHighlight="#e0f2fe"></div>
  `,
})
class HostComponent {}

// Test DOMs may rewrite #hex colours (for example to rgb(...)), so we compare normalised values.
function normalize(color: string): string {
  const probe = document.createElement('div');
  probe.style.backgroundColor = color;
  return probe.style.backgroundColor;
}

describe('HighlightDirective', () => {
  let bare: HTMLElement;
  let custom: HTMLElement;

  beforeEach(() => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    bare = root.querySelector('#bare') as HTMLElement;
    custom = root.querySelector('#custom') as HTMLElement;
  });

  it('uses light yellow by default, even as a bare attribute', () => {
    bare.dispatchEvent(new Event('mouseenter'));
    expect(bare.style.backgroundColor).toBe(normalize('#fef9c3'));
  });

  it('uses the colour given as a value', () => {
    custom.dispatchEvent(new Event('mouseenter'));
    expect(custom.style.backgroundColor).toBe(normalize('#e0f2fe'));
  });

  it('brings the original colour back on leave', () => {
    custom.style.backgroundColor = 'rgb(1, 2, 3)';
    custom.dispatchEvent(new Event('mouseenter'));
    custom.dispatchEvent(new Event('mouseleave'));
    expect(custom.style.backgroundColor).toBe('rgb(1, 2, 3)');

    bare.dispatchEvent(new Event('mouseenter'));
    bare.dispatchEvent(new Event('mouseleave'));
    expect(bare.style.backgroundColor).toBe('');
  });
});