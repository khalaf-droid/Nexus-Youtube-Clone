import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'comment-form',
  imports: [CommonModule, FormsModule, RouterLink],
  standalone: true,
  template: `
    <div class="flex gap-4 items-start py-3">
      <!-- User Avatar -->
      <div class="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-surface-variant flex items-center justify-center">
        @if (auth.isAuthenticated()) {
          <img
            class="w-full h-full object-cover"
            [src]="avatarUrl()"
            [alt]="userName()"
          />
        } @else {
          <span class="material-symbols-rounded text-on-surface-variant">person</span>
        }
      </div>

      <!-- Form field -->
      <div class="flex-1">
        @if (auth.isAuthenticated()) {
          <textarea
            class="w-full bg-transparent border-b border-divider text-sm text-on-surface py-2 outline-none focus:border-accent transition-colors resize-none overflow-hidden"
            [placeholder]="placeholder()"
            [rows]="isFocused() ? 3 : 1"
            [disabled]="loading()"
            [(ngModel)]="content"
            (focus)="isFocused.set(true)"
            (input)="adjustHeight($event)"
          ></textarea>

          <!-- Actions -->
          @if (isFocused() || content.trim()) {
            <div class="flex gap-2 justify-end mt-2 animate-fade-in">
              <button
                class="px-4 py-2 text-xs font-semibold text-on-surface hover:bg-surface-variant rounded-full transition-colors"
                [disabled]="loading()"
                (click)="cancel()"
              >
                Cancel
              </button>
              <button
                class="px-4 py-2 text-xs font-semibold bg-primary text-on-primary rounded-full hover:opacity-95 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                [disabled]="!content.trim() || loading()"
                (click)="submit()"
              >
                {{ submitLabel() }}
              </button>
            </div>
          }
        } @else {
          <div class="w-full border-b border-divider py-2 flex items-center justify-between">
            <span class="text-sm text-on-surface-variant">Sign in to add a comment</span>
            <a routerLink="/auth/login" class="text-sm font-semibold text-primary hover:text-primary-hover transition-colors px-3 py-1 rounded-full hover:bg-surface-variant">Sign in</a>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentFormComponent {
  readonly placeholder = input<string>('Add a comment...');
  readonly submitLabel = input<string>('Comment');
  readonly loading = input<boolean>(false);
  readonly postComment = output<string>();

  readonly auth = inject(AuthService);

  readonly isFocused = signal(false);
  content = '';

  readonly userName = computed(() => {
    const user = this.auth.currentUser();
    return user?.fullName || user?.username || 'Guest';
  });

  readonly avatarUrl = computed(() => {
    const user = this.auth.currentUser();
    return user?.avatar?.url || `https://i.pravatar.cc/36?u=${user?._id ?? 'guest'}`;
  });

  adjustHeight(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }

  cancel(): void {
    this.content = '';
    this.isFocused.set(false);
  }

  submit(): void {
    if (this.content.trim()) {
      this.postComment.emit(this.content.trim());
      this.content = '';
      this.isFocused.set(false);
    }
  }
}
