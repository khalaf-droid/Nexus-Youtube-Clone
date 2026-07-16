import { A11yModule, LiveAnnouncer } from '@angular/cdk/a11y';
import { OverlayModule } from '@angular/cdk/overlay';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  type ApplicationConfig,
  ErrorHandler,
  importProvidersFrom,
  inject,
  provideEnvironmentInitializer,
} from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MAT_DIALOG_DEFAULT_OPTIONS, type MatDialogConfig } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MAT_MENU_DEFAULT_OPTIONS } from '@angular/material/menu';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS, type MatSnackBarConfig } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MAT_TOOLTIP_DEFAULT_OPTIONS } from '@angular/material/tooltip';
import { provideAnimations } from '@angular/platform-browser/animations';
import {
  PreloadAllModules,
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withPreloading,
  withViewTransitions,
} from '@angular/router';

import { authInterceptor } from './core/api/auth.interceptor';
import { loggingInterceptor } from './core/interceptors/logging.interceptor';
import { requestIdInterceptor } from './core/interceptors/request-id.interceptor';
import { retryInterceptor } from './core/interceptors/retry.interceptor';
import { ErrorService } from './core/services/error.service';
import { ThemeService } from './core/services/theme.service';
import { routes } from './app.routes';

function themeInitializer() {
  inject(ThemeService);
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      withPreloading(PreloadAllModules),
    ),
    provideHttpClient(
      withInterceptors([
        authInterceptor,
        requestIdInterceptor,
        loggingInterceptor,
        retryInterceptor,
      ]),
    ),
    {
      provide: ErrorHandler,
      useClass: ErrorService,
    },
    provideAnimations(),
    provideEnvironmentInitializer(themeInitializer),

    importProvidersFrom(
      OverlayModule,
      A11yModule,
      MatDialogModule,
      MatMenuModule,
      MatSnackBarModule,
      MatTooltipModule,
    ),

    LiveAnnouncer,

    {
      provide: MAT_DIALOG_DEFAULT_OPTIONS,
      useValue: {
        disableClose: false,
        maxWidth: '90vw',
        maxHeight: '90vh',
        panelClass: 'bg-surface text-on-surface rounded-xl',
        backdropClass: 'bg-black/50',
      } as MatDialogConfig,
    },
    {
      provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
      useValue: {
        duration: 5000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: 'bg-surface text-on-surface rounded-lg',
      } as MatSnackBarConfig,
    },
    {
      provide: MAT_TOOLTIP_DEFAULT_OPTIONS,
      useValue: {
        showDelay: 500,
        hideDelay: 0,
        tooltipClass: 'bg-surface text-on-surface rounded-md',
      },
    },
    {
      provide: MAT_MENU_DEFAULT_OPTIONS,
      useValue: {
        backdropClass: 'bg-black/30',
        panelClass: 'bg-surface text-on-surface rounded-lg',
      },
    },
  ],
};
