import { ChangeDetectionStrategy, Component, forwardRef, input, output } from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-toggle-switch',
  standalone: true,
  template: `
    <button
      type="button"
      role="switch"
      class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      [attr.aria-checked]="checked"
      [disabled]="disabled()"
      [class.bg-primary]="checked"
      [class.bg-surface-variant]="!checked"
      [class.opacity-50]="disabled()"
      [class.cursor-not-allowed]="disabled()"
      (click)="toggle()"
    >
      <span class="sr-only">{{ ariaLabel() }}</span>
      <span
        aria-hidden="true"
        class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-surface shadow ring-0 transition duration-200 ease-in-out"
        [class.translate-x-5]="checked"
        [class.translate-x-0]="!checked"
      ></span>
    </button>
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      // eslint-disable-next-line @angular-eslint/no-forward-ref
      useExisting: forwardRef(() => ToggleSwitchComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleSwitchComponent implements ControlValueAccessor {
  readonly ariaLabel = input<string>('Toggle');
  readonly disabled = input<boolean>(false);
  readonly changed = output<boolean>();

  checked = false;

  private onChange: (value: boolean) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  toggle(): void {
    if (this.disabled()) return;
    this.checked = !this.checked;
    this.onChange(this.checked);
    this.onTouched();
    this.changed.emit(this.checked);
  }

  writeValue(value: boolean): void {
    this.checked = !!value;
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    // Handled by the input signal 'disabled' in real usage, but keeping interface satisfaction
  }
}
