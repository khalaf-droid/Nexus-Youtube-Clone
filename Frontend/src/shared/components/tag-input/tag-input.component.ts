import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-tag-input',
  standalone: true,
  template: `
    <div
      class="w-full bg-surface border border-divider rounded-xl p-2 min-h-[56px] flex flex-wrap gap-2 items-center focus-within:border-primary transition-colors"
    >
      @for (tag of tags(); track tag) {
        <div
          class="flex items-center gap-1 bg-surface-variant text-on-surface text-sm px-3 py-1.5 rounded-full"
        >
          <span>{{ tag }}</span>
          <button
            type="button"
            class="text-on-surface-variant hover:text-error transition-colors flex items-center justify-center"
            (click)="removeTag($index)"
          >
            >
            <span class="material-symbols-rounded text-sm">close</span>
          </button>
        </div>
      }
      <input
        #inputRef
        type="text"
        class="flex-1 min-w-[120px] bg-transparent border-none outline-none text-on-surface text-sm p-1"
        [placeholder]="tags().length < maxTags() ? placeholder() : 'Max tags reached'"
        [disabled]="tags().length >= maxTags()"
        (keydown.enter)="addTag(inputRef, $event)"
        (keydown.comma)="addTag(inputRef, $event)"
        (blur)="addTag(inputRef, null)"
      />
    </div>
    <p class="text-xs text-on-surface-variant mt-1.5 ml-1">
      {{ tags().length }} / {{ maxTags() }} tags used
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TagInputComponent {
  readonly tags = input.required<string[]>();
  readonly tagsChange = output<string[]>();
  readonly placeholder = input<string>('Add a tag...');
  readonly maxTags = input<number>(15);

  addTag(inputElement: HTMLInputElement, event: Event | null): void {
    if (event) {
      event.preventDefault();
    }

    const value = inputElement.value.trim().replace(/,/g, '');
    if (value && this.tags().length < this.maxTags() && !this.tags().includes(value)) {
      this.tagsChange.emit([...this.tags(), value]);
    }
    inputElement.value = '';
  }

  removeTag(index: number): void {
    const newTags = [...this.tags()];
    newTags.splice(index, 1);
    this.tagsChange.emit(newTags);
  }
}
