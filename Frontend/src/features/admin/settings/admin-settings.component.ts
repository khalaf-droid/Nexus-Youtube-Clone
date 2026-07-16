import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService, PlatformSettings } from '../services/admin.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-settings.component.html'
})
export class AdminSettingsComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);

  isLoading = signal(true);
  isSaving = signal(false);
  successMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  settingsForm!: FormGroup;

  ngOnInit() {
    this.initForm();
    this.loadSettings();
  }

  initForm() {
    this.settingsForm = this.fb.group({
      platformName: ['', Validators.required],
      platformTagline: [''],
      supportEmail: ['', [Validators.required, Validators.email]],
      
      allowRegistration: [true],
      requireEmailVerification: [false],
      
      maintenanceMode: [false],
      maintenanceMessage: [''],
      
      maxVideoSizeMb: [50, [Validators.required, Validators.min(1)]],
      maxThumbnailSizeMb: [5, [Validators.required, Validators.min(1)]],
      apiRateLimitPerMinute: [100, Validators.required],
      
      commentsEnabled: [true],
      likesEnabled: [true],
      sharingEnabled: [true],
      playlistsEnabled: [true],
      
      cloudinaryEnabled: [true]
    });
  }

  loadSettings() {
    this.isLoading.set(true);
    this.adminService.getSettings().subscribe({
      next: (res) => {
        this.settingsForm.patchValue(res.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load settings.');
        this.isLoading.set(false);
      }
    });
  }

  saveSettings() {
    if (this.settingsForm.invalid) {
      this.errorMessage.set('Please fix the errors in the form before saving.');
      return;
    }

    this.isSaving.set(true);
    this.successMessage.set(null);
    this.errorMessage.set(null);

    const data: Partial<PlatformSettings> = this.settingsForm.value;

    this.adminService.updateSettings(data).subscribe({
      next: (res) => {
        this.settingsForm.patchValue(res.data);
        this.successMessage.set('Platform settings updated successfully.');
        this.isSaving.set(false);
        
        setTimeout(() => this.successMessage.set(null), 5000);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to update settings.');
        this.isSaving.set(false);
      }
    });
  }
}
