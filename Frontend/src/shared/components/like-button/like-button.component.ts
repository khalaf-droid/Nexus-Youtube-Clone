import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  type OnInit,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { LikeService } from '../../../core/services/like.service';
import { CompactNumberPipe } from '../../pipes/compact-number.pipe';

@Component({
  selector: 'app-like-button',
  imports: [CompactNumberPipe],
  standalone: true,
  template: `
    <button
      type="button"
      class="flex items-center gap-2 px-4 py-2 rounded-full transition-colors"
      [class.bg-surface-container-high]="liked()"
      [class.text-primary]="liked()"
      (click)="toggle()"
    >
      <span
        class="material-symbols-rounded"
        [class.filled]="liked()"
        >thumb_up</span
      >
      <span>{{ count() | compactNumber }}</span>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LikeButtonComponent implements OnInit {
  private readonly likeService = inject(LikeService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly targetId = input.required<string>();
  readonly type = input<'video' | 'comment'>('video');
  readonly initialLiked = input(false);
  readonly initialCount = input(0);

  readonly liked = signal(false);
  readonly count = signal(0);

  ngOnInit(): void {
    this.liked.set(this.initialLiked());
    this.count.set(this.initialCount());
  }

  toggle(): void {
    if (!this.auth.isAuthenticated()) {
      void this.router.navigate(['/login']);
      return;
    }

    const prevLiked = this.liked();
    const prevCount = this.count();
    this.liked.update((v) => !v);
    this.count.update((c) => (prevLiked ? c - 1 : c + 1));

    const req =
      this.type() === 'video'
        ? this.likeService.toggleVideoLike(this.targetId())
        : this.likeService.toggleCommentLike(this.targetId());

    req.subscribe({
      error: () => {
        this.liked.set(prevLiked);
        this.count.set(prevCount);
      },
    });
  }
}
