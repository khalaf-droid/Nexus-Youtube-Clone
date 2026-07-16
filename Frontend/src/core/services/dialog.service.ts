import { inject, Injectable } from '@angular/core';
import { MatDialog, type MatDialogRef } from '@angular/material/dialog';
import { type Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly matDialog = inject(MatDialog);

  confirm(data: ConfirmDialogData): Observable<boolean> {
    const ref: MatDialogRef<ConfirmDialogComponent, boolean> = this.matDialog.open(
      ConfirmDialogComponent,
      {
        data,
        width: '400px',
        panelClass: ['nexus-dialog'],
        disableClose: false,
      },
    );
    return ref.afterClosed().pipe(map((result) => result === true));
  }

  alert(title: string, message: string): Observable<void> {
    const ref = this.matDialog.open(ConfirmDialogComponent, {
      data: { title, message, confirmLabel: 'OK', cancelLabel: undefined } as ConfirmDialogData,
      width: '400px',
      panelClass: ['nexus-dialog'],
    });
    return ref.afterClosed().pipe(map(() => undefined));
  }

  closeAll(): void {
    this.matDialog.closeAll();
  }
}
