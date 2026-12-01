import {
  Directive, ElementRef, HostListener, inject, input, OnDestroy, OnInit, Renderer2
} from '@angular/core';

@Directive({ selector: '[appTooltip]' })
export class TooltipDirective implements OnInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private bubble: HTMLElement | null = null;

  appTooltip = input<string>('');

  ngOnInit(): void {
    // The bubble is placed under the host, so the host must be a positioning context.
    this.renderer.addClass(this.host.nativeElement, 'relative');
  }

  @HostListener('mouseenter')
  show(): void {
    const text = this.appTooltip();
    if (!text || this.bubble) {
      return;
    }
    const bubble = this.renderer.createElement('span') as HTMLElement;
    this.renderer.appendChild(bubble, this.renderer.createText(text));
    const classes = [
      'absolute', 'left-0', 'top-full', 'z-10', 'mt-1', 'w-max', 'max-w-xs',
      'rounded', 'bg-gray-900', 'px-2', 'py-1', 'text-xs', 'text-white', 'shadow-lg'
    ];
    for (const cssClass of classes) {
      this.renderer.addClass(bubble, cssClass);
    }
    this.renderer.appendChild(this.host.nativeElement, bubble);
    this.bubble = bubble;
  }

  @HostListener('mouseleave')
  hide(): void {
    if (this.bubble) {
      this.renderer.removeChild(this.host.nativeElement, this.bubble);
      this.bubble = null;
    }
  }

  ngOnDestroy(): void {
    this.hide();
  }
}