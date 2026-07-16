import { type CanDeactivateFn } from '@angular/router';
import { type Observable } from 'rxjs';

export interface HasUnsavedChanges {
  canDeactivate(): boolean | Observable<boolean> | Promise<boolean>;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) => {
  if (!component?.canDeactivate) {
    return true;
  }

  const result = component.canDeactivate();

  if (typeof result === 'boolean') {
    if (!result) {
      return window.confirm('You have unsaved changes. Are you sure you want to leave?');
    }
    return true;
  }

  return result;
};
