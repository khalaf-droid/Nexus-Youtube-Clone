import { Directive, ElementRef, inject, output } from '@angular/core';

@Directive({ selector: '[appClickOutside]' })
export class ClickOutsideDirective {
  private readonly el = inject(ElementRef<HTMLElement>);
  readonly clickedOutside = output<void>();

  constructor() {
    document.addEventListener('click', (event: MouseEvent) => {
      if (!this.el.nativeElement.contains(event.target as Node)) {
        this.clickedOutside.emit();
      }
    });
  }
}
