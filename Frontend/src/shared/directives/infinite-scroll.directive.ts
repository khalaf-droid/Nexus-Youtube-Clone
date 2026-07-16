import { Directive, ElementRef, inject, type OnDestroy, type OnInit, output } from '@angular/core';

@Directive({ selector: '[appInfiniteScroll]' })
export class InfiniteScrollDirective implements OnInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  readonly scrolled = output<void>();

  private observer?: IntersectionObserver;

  ngOnInit(): void {
    const sentinel = document.createElement('div');
    sentinel.style.height = '1px';
    this.el.nativeElement.appendChild(sentinel);

    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          this.scrolled.emit();
        }
      },
      { root: null, rootMargin: '200px', threshold: 0 },
    );
    this.observer.observe(sentinel);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
