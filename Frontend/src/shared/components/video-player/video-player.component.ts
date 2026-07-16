import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  type ElementRef,
  input,
  signal,
  ViewChild,
} from '@angular/core';

@Component({
  selector: 'video-player',
  imports: [NgClass],
  standalone: true,
  template: `
    <div
      class="relative w-full aspect-video bg-black rounded-global overflow-hidden group/player"
      (mousemove)="onMouseMove()"
      (mouseleave)="onMouseLeave()"
    >
      <!-- Video Element -->
      <video
        #videoEl
        class="w-full h-full object-contain cursor-pointer"
        [src]="videoUrl()"
        [poster]="posterUrl()"
        (click)="togglePlay()"
        (timeupdate)="onTimeUpdate()"
        (loadedmetadata)="onLoadedMetadata()"
        (ended)="onVideoEnded()"
      ></video>

      <!-- Big Center Play/Pause button on hover/pause -->
      <div
        class="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none transition-opacity duration-200"
        [ngClass]="isPlaying() ? 'opacity-0' : 'opacity-100'"
      >
        <button
          class="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-dark transition-transform active:scale-95"
          aria-label="Play video"
        >
          <span class="material-symbols-rounded text-4xl">
            {{ isPlaying() ? 'pause' : 'play_arrow' }}
          </span>
        </button>
      </div>

      <!-- Controls Overlay -->
      <div
        class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 flex flex-col gap-2 transition-opacity duration-300 pointer-events-auto"
        [ngClass]="showControls() ? 'opacity-100' : 'opacity-0 pointer-events-none'"
      >
        <!-- Progress Bar -->
        <div class="flex items-center gap-2 group/progress">
          <input
            type="range"
            min="0"
            class="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-primary hover:h-1.5 transition-all outline-none"
            aria-label="Progress bar"
            [max]="duration()"
            [value]="currentTime()"
            (input)="onSeek($event)"
          />
        </div>

        <!-- Control Buttons -->
        <div class="flex items-center justify-between text-white">
          <div class="flex items-center gap-4">
            <!-- Play/Pause -->
            <button
              class="hover:text-primary transition-colors"
              [attr.aria-label]="isPlaying() ? 'Pause' : 'Play'"
              (click)="togglePlay()"
            >
              <span class="material-symbols-rounded text-2xl">
                {{ isPlaying() ? 'pause' : 'play_arrow' }}
              </span>
            </button>

            <!-- Volume -->
            <div class="flex items-center gap-2 group/volume">
              <button
                class="hover:text-primary transition-colors"
                [attr.aria-label]="isMuted() ? 'Unmute' : 'Mute'"
                (click)="toggleMute()"
              >
                <span class="material-symbols-rounded text-2xl">
                  {{
                    isMuted() || volume() === 0
                      ? 'volume_off'
                      : volume() < 0.5
                        ? 'volume_down'
                        : 'volume_up'
                  }}
                </span>
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                class="w-0 overflow-hidden group-hover/volume:w-16 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-primary transition-all outline-none"
                aria-label="Volume slider"
                [value]="volume()"
                (input)="onVolumeChange($event)"
              />
            </div>

            <!-- Time Display -->
            <span class="text-xs font-medium">
              {{ formatTime(currentTime()) }} / {{ formatTime(duration()) }}
            </span>
          </div>

          <div class="flex items-center gap-4">
            <!-- Settings / Quality -->
            <div class="relative">
              <!-- Settings Menu -->
              <div
                class="absolute bottom-full right-0 mb-4 bg-surface/95 backdrop-blur-md rounded-xl border border-white/10 p-2 min-w-[150px] transition-all transform origin-bottom-right shadow-2xl"
                [ngClass]="showSettings() ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'"
              >
                <div class="text-xs font-semibold text-on-surface-variant px-3 py-2 uppercase tracking-wider">Playback Speed</div>
                <div class="flex flex-col gap-1">
                  @for (speed of [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]; track speed) {
                    <button
                      class="flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm transition-colors hover:bg-white/10"
                      [class.text-primary]="playbackSpeed() === speed"
                      [class.bg-primary/10]="playbackSpeed() === speed"
                      (click)="setPlaybackSpeed(speed)"
                    >
                      <span>{{ speed === 1 ? 'Normal' : speed + 'x' }}</span>
                      @if (playbackSpeed() === speed) {
                        <span class="material-symbols-rounded text-sm">check</span>
                      }
                    </button>
                  }
                </div>
              </div>

              <button
                class="hover:text-primary transition-colors relative"
                aria-label="Settings"
                (click)="toggleSettings($event)"
              >
                <span class="material-symbols-rounded text-2xl" [class.rotate-90]="showSettings()" class="transition-transform duration-300">settings</span>
              </button>
            </div>

            <!-- Fullscreen -->
            <button
              class="hover:text-primary transition-colors"
              aria-label="Fullscreen"
              (click)="toggleFullscreen()"
            >
              <span class="material-symbols-rounded text-2xl">
                {{ isFullscreen() ? 'fullscreen_exit' : 'fullscreen' }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    input[type='range']::-webkit-slider-runnable-track {
      background: transparent;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoPlayerComponent {
  readonly videoUrl = input.required<string>();
  readonly posterUrl = input<string>('');

  @ViewChild('videoEl') videoEl!: ElementRef<HTMLVideoElement>;

  readonly isPlaying = signal(false);
  readonly isMuted = signal(false);
  readonly volume = signal(1);
  readonly currentTime = signal(0);
  readonly duration = signal(0);
  readonly isFullscreen = signal(false);
  readonly showControls = signal(true);
  readonly showSettings = signal(false);
  readonly playbackSpeed = signal(1);

  private controlsTimeoutId: any;

  constructor() {
    effect(() => {
      // Pause video if URL changes
      this.videoUrl();
      this.isPlaying.set(false);
      this.currentTime.set(0);
    });
  }

  togglePlay(): void {
    const video = this.videoEl.nativeElement;
    if (this.isPlaying()) {
      video.pause();
      this.isPlaying.set(false);
    } else {
      void video.play();
      this.isPlaying.set(true);
    }
    this.resetControlsTimeout();
  }

  toggleMute(): void {
    const video = this.videoEl.nativeElement;
    video.muted = !video.muted;
    this.isMuted.set(video.muted);
  }

  onVolumeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const vol = parseFloat(target.value);
    const video = this.videoEl.nativeElement;
    video.volume = vol;
    this.volume.set(vol);
    if (vol > 0 && this.isMuted()) {
      video.muted = false;
      this.isMuted.set(false);
    }
  }

  onTimeUpdate(): void {
    this.currentTime.set(this.videoEl.nativeElement.currentTime);
  }

  onLoadedMetadata(): void {
    this.duration.set(this.videoEl.nativeElement.duration);
  }

  onVideoEnded(): void {
    this.isPlaying.set(false);
    this.showControls.set(true);
  }

  onSeek(event: Event): void {
    const target = event.target as HTMLInputElement;
    const seekTime = parseFloat(target.value);
    this.videoEl.nativeElement.currentTime = seekTime;
    this.currentTime.set(seekTime);
  }

  toggleFullscreen(): void {
    const container = this.videoEl.nativeElement.parentElement;
    if (!container) return;

    if (!document.fullscreenElement) {
      void container.requestFullscreen();
      this.isFullscreen.set(true);
    } else {
      void document.exitFullscreen();
      this.isFullscreen.set(false);
    }
  }

  toggleSettings(event: Event): void {
    event.stopPropagation();
    this.showSettings.set(!this.showSettings());
  }

  setPlaybackSpeed(speed: number): void {
    const video = this.videoEl.nativeElement;
    video.playbackRate = speed;
    this.playbackSpeed.set(speed);
    this.showSettings.set(false);
  }

  onMouseMove(): void {
    this.showControls.set(true);
    this.resetControlsTimeout();
  }

  onMouseLeave(): void {
    if (this.isPlaying() && !this.showSettings()) {
      this.showControls.set(false);
    }
  }

  private resetControlsTimeout(): void {
    if (this.controlsTimeoutId) {
      clearTimeout(this.controlsTimeoutId);
    }
    if (this.isPlaying() && !this.showSettings()) {
      this.controlsTimeoutId = setTimeout(() => {
        this.showControls.set(false);
      }, 2500);
    }
  }

  formatTime(seconds: number): string {
    if (!seconds || isNaN(seconds)) return '0:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${m}:${String(s).padStart(2, '0')}`;
  }
}
