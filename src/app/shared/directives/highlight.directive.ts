import { Directive, ElementRef, HostListener, inject, input, Renderer2 } from '@angular/core';

const DEFAULT_COLOR = '#fef9c3';

@Directive({ selector: '[appHighlight]' })
export class HighlightDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private original = '';

  // Used as a bare attribute (appHighlight), the value is '' : we fall back to the default.
  appHighlight = input<string>(DEFAULT_COLOR);

  @HostListener('mouseenter')
  onEnter(): void {
    this.original = this.host.nativeElement.style.backgroundColor;
    this.renderer.setStyle(
      this.host.nativeElement,
      'backgroundColor',
      this.appHighlight() || DEFAULT_COLOR
    );
  }

  @HostListener('mouseleave')
  onLeave(): void {
    this.renderer.setStyle(this.host.nativeElement, 'backgroundColor', this.original);
  }
}