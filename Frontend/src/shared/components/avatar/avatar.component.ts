import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

import { getInitials } from '../../utils/media.utils';

@Component({
  selector: 'app-avatar',
  template: `
    @if (src() && !failed()) {
      <img
        class="w-full h-full object-cover"
        [src]="src()!"
        [alt]="alt()"
        (error)="failed.set(true)"
      />
    } @else {
      <span class="font-semibold">{{ getInitials(alt()) }}</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'inline-flex items-center justify-center rounded-full bg-accent text-on-accent overflow-hidden shrink-0',
    '[class.w-6]': 'size() === "sm"',
    '[class.h-6]': 'size() === "sm"',
    '[class.text-xs]': 'size() === "sm"',
    '[class.w-9]': 'size() === "md"',
    '[class.h-9]': 'size() === "md"',
    '[class.text-sm]': 'size() === "md"',
    '[class.w-12]': 'size() === "lg"',
    '[class.h-12]': 'size() === "lg"',
    '[class.text-base]': 'size() === "lg"',
  },
})
export class AvatarComponent {
  readonly src = input<string | undefined>('');
  readonly alt = input.required<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  readonly failed = signal(false);
  protected readonly getInitials = getInitials;
}
