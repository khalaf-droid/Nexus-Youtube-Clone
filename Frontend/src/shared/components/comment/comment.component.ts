import { CommonModule, DatePipe } from '@angular/common';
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

import { AuthService } from '../../../core/auth/auth.service';
import { type Comment } from '../../../core/models/comment.model';

@Component({
  selector: 'comment-item',
  imports: [CommonModule, DatePipe, FormsModule],
  standalone: true,
  template: `
    <div [id]="'comment-' + comment()._id" class="flex gap-4 group/comment py-2">
      <!-- Owner Avatar -->
      <div class="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-surface-variant">
        <img
          class="w-full h-full object-cover"
          [src]="avatarUrl()"
          [alt]="ownerName()"
        />
      </div>

      <!-- Comment body -->
      <div class="flex-1 min-w-0">
        <!-- Header: name + timestamp -->
        <div class="flex items-center gap-2 mb-1">
          <span class="text-sm font-semibold text-on-surface truncate">{{ ownerName() }}</span>
          <span class="text-xs text-on-surface-variant">
            {{ comment().createdAt | date: 'short' }}
          </span>
        </div>

        @if (isEditing()) {
          <!-- Edit Form -->
          <div class="mt-1 flex flex-col gap-2">
            <textarea
              class="w-full bg-background border border-divider text-sm text-on-surface p-2 rounded-global focus:border-accent focus:ring-1 focus:ring-accent outline-none"
              rows="2"
              [(ngModel)]="editContent"
            ></textarea>
            <div class="flex gap-2 justify-end">
              <button
                class="px-3 py-1.5 text-xs text-on-surface hover:bg-surface-variant rounded-full transition-colors"
                (click)="cancelEdit()"
              >
                Cancel
              </button>
              <button
                class="px-3 py-1.5 text-xs bg-primary text-on-primary rounded-full hover:opacity-95 transition-opacity"
                [disabled]="!editContent.trim()"
                (click)="saveEdit()"
              >
                Save
              </button>
            </div>
          </div>
        } @else {
          <!-- Content text -->
          <p class="text-sm text-on-surface whitespace-pre-line leading-relaxed">
            {{ comment().content }}
          </p>

          <!-- Action bar -->
          <div class="flex items-center gap-4 mt-2 text-on-surface-variant select-none">
            <!-- Like -->
            <button
              class="flex items-center gap-1 hover:text-on-surface transition-colors"
              aria-label="Like comment"
              (click)="onLike()"
            >
              <span class="material-symbols-rounded text-lg">thumb_up</span>
              <span class="text-xs">{{ comment().likes ?? 0 }}</span>
            </button>

            <!-- Reply (stub) -->
            <button
              class="text-xs font-semibold hover:text-on-surface transition-colors"
              (click)="reply.emit()"
            >
              Reply
            </button>

            <!-- Edit/Delete controls (Only visible to owner of the comment) -->
            @if (isOwner()) {
              <div
                class="flex items-center gap-2 ml-auto opacity-0 group-hover/comment:opacity-100 transition-opacity"
              >
                <button
                  class="p-1 hover:text-on-surface rounded transition-colors"
                  title="Edit comment"
                  (click)="startEdit()"
                >
                  <span class="material-symbols-rounded text-lg">edit</span>
                </button>
                <button
                  class="p-1 hover:text-error rounded transition-colors"
                  title="Delete comment"
                  (click)="delete.emit()"
                >
                  <span class="material-symbols-rounded text-lg">delete</span>
                </button>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentItemComponent {
  readonly comment = input.required<Comment>();
  readonly edit = output<{ id: string; content: string }>();
  readonly delete = output<void>();
  readonly reply = output<void>();
  readonly like = output<void>();

  private readonly auth = inject(AuthService);

  readonly isOwner = computed(() => {
    const user = this.auth.currentUser();
    return user !== null && user._id === this.comment().owner._id;
  });

  readonly ownerName = computed(() => {
    return this.comment().owner.fullName || this.comment().owner.username || 'Anonymous';
  });

  readonly avatarUrl = computed(() => {
    return (
      this.comment().owner.avatar?.url || `https://i.pravatar.cc/36?u=${this.comment().owner._id}`
    );
  });

  readonly isEditing = signal(false);
  editContent = '';

  startEdit(): void {
    this.editContent = this.comment().content;
    this.isEditing.set(true);
  }

  cancelEdit(): void {
    this.isEditing.set(false);
  }

  saveEdit(): void {
    if (this.editContent.trim()) {
      this.edit.emit({ id: this.comment()._id, content: this.editContent.trim() });
      this.isEditing.set(false);
    }
  }

  onLike(): void {
    this.like.emit();
  }
}
