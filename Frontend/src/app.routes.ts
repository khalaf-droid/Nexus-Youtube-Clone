import { type Routes } from '@angular/router';

import { authGuard } from './core/auth/auth.guard';
import { guestGuard } from './core/auth/guest.guard';
import { searchRedirectGuard } from './core/auth/search-redirect.guard';
import { adminGuard } from './core/guards/admin.guard';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { PlayerLayoutComponent } from './layouts/player-layout/player-layout.component';
import { SettingsLayoutComponent } from './layouts/settings-layout/settings-layout.component';
import { StudioLayoutComponent } from './layouts/studio-layout/studio-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      // PUBLIC ROUTES in Main Layout
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
        title: 'Home',
      },
      {
        path: 'home',
        redirectTo: '',
        pathMatch: 'full',
      },
      {
        path: 'search',
        canActivate: [searchRedirectGuard],
        loadComponent: () =>
          import('./features/video/search/search.component').then((m) => m.SearchComponent),
        title: 'Search',
      },
      {
        path: 'c/:username',
        loadComponent: () =>
          import('./features/channel/profile/channel-profile.component').then(
            (m) => m.ChannelProfileComponent,
          ),
        title: 'Channel',
      },
      {
        path: 'c/:username/videos',
        loadComponent: () =>
          import('./features/channel/videos/channel-videos.component').then(
            (m) => m.ChannelVideosComponent,
          ),
        title: 'Channel Videos',
      },
      {
        path: 'c/:username/playlists',
        loadComponent: () =>
          import('./features/channel/playlists/channel-playlists.component').then(
            (m) => m.ChannelPlaylistsComponent,
          ),
        title: 'Channel Playlists',
      },
      {
        path: 'playlist/:playlistId',
        loadComponent: () =>
          import('./features/playlist/detail/playlist-detail.component').then(
            (m) => m.PlaylistDetailComponent,
          ),
        title: 'Playlist',
      },

      // PROTECTED ROUTES in Main Layout
      {
        path: 'feed/history',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/feed/history/history.component').then((m) => m.HistoryComponent),
        title: 'Watch History',
      },
      {
        path: 'feed/liked',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/feed/liked/liked.component').then((m) => m.LikedComponent),
        title: 'Liked Videos',
      },
      {
        path: 'feed/subscriptions',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/feed/subscriptions/subscriptions.component').then(
            (m) => m.SubscriptionsComponent,
          ),
        title: 'Subscriptions',
      },
      {
        path: 'feed/playlists',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/feed/playlists/playlists-feed.component').then(
            (m) => m.PlaylistsFeedComponent,
          ),
        title: 'My Playlists',
      },
      {
        path: 'notifications',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/notifications/notifications.component').then(
            (m) => m.NotificationsComponent,
          ),
        title: 'Notifications',
      },
    ],
  },
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/auth/login/login.component').then((m) => m.LoginComponent),
        title: 'Login',
      },
      {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
        title: 'Register',
      },
      {
        path: 'verify-otp',
        // Publicly accessible but only useful with ?email
        loadComponent: () =>
          import('./features/auth/verify-otp/verify-otp.component').then(
            (m) => m.VerifyOtpComponent,
          ),
        title: 'Verify Email',
      },
      {
        path: 'forgot-password',
        // Publicly accessible, no guard needed (even logged in users might click it)
        loadComponent: () =>
          import('./features/auth/forgot-password/forgot-password.component').then(
            (m) => m.ForgotPasswordComponent,
          ),
        title: 'Forgot Password',
      },
      {
        path: 'reset-password',
        // Publicly accessible
        loadComponent: () =>
          import('./features/auth/reset-password/reset-password.component').then(
            (m) => m.ResetPasswordComponent,
          ),
        title: 'Reset Password',
      },
    ],
  },
  {
    path: '',
    component: PlayerLayoutComponent,
    children: [
      {
        path: 'watch/:videoId',
        loadComponent: () =>
          import('./features/video/watch/watch.component').then((m) => m.WatchComponent),
        title: 'Watch Video',
      },
    ],
  },
  {
    path: '',
    canActivate: [authGuard],
    component: StudioLayoutComponent,
    children: [
      { path: 'studio', pathMatch: 'full', redirectTo: 'studio/dashboard' },
      {
        path: 'studio/dashboard',
        loadComponent: () =>
          import('./features/studio/dashboard/studio-dashboard.component').then(
            (m) => m.StudioDashboardComponent,
          ),
        title: 'Studio Dashboard',
      },
      {
        path: 'studio/content',
        loadComponent: () =>
          import('./features/studio/content/studio-content.component').then(
            (m) => m.StudioContentComponent,
          ),
        title: 'Studio Content',
      },
      {
        path: 'studio/upload',
        loadComponent: () =>
          import('./features/studio/upload/studio-upload.component').then(
            (m) => m.StudioUploadComponent,
          ),
        title: 'Upload Video',
      },
      {
        path: 'studio/video/:videoId/edit',
        loadComponent: () =>
          import('./features/studio/edit-video/edit-video.component').then(
            (m) => m.EditVideoComponent,
          ),
        title: 'Edit Video',
      },
      {
        path: 'studio/playlists',
        loadComponent: () =>
          import('./features/studio/playlists/studio-playlists.component').then(
            (m) => m.StudioPlaylistsComponent,
          ),
        title: 'Studio Playlists',
      },
      {
        path: 'studio/subscribers',
        loadComponent: () =>
          import('./features/studio/subscribers/studio-subscribers.component').then(
            (m) => m.StudioSubscribersComponent,
          ),
        title: 'Subscribers',
      },
      {
        path: 'studio/analytics',
        loadComponent: () =>
          import('./features/studio/analytics/studio-analytics.component').then(
            (m) => m.StudioAnalyticsComponent,
          ),
        title: 'Analytics',
      },
    ],
  },
  {
    path: '',
    canActivate: [authGuard],
    component: SettingsLayoutComponent,
    children: [
      {
        path: 'settings/profile',
        loadComponent: () =>
          import('./features/settings/profile/profile-settings.component').then(
            (m) => m.ProfileSettingsComponent,
          ),
        title: 'Profile Settings',
      },
      {
        path: 'settings/security',
        loadComponent: () =>
          import('./features/settings/security/security-settings.component').then(
            (m) => m.SecuritySettingsComponent,
          ),
        title: 'Security Settings',
      },
      {
        path: 'settings/channel',
        loadComponent: () =>
          import('./features/settings/channel/channel-settings.component').then(
            (m) => m.ChannelSettingsComponent,
          ),
        title: 'Channel Settings',
      },
    ],
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES)
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then((m) => m.NotFoundPageComponent),
    title: 'Not Found',
  },
];
