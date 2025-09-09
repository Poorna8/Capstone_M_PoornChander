// src/app/admin/coupons/assign-coupon-dialog.component.ts
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { MatListModule } from '@angular/material/list';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { UsersService, SimpleUserDto } from '../../../services/users.service';
import { CouponService } from '../../../services/coupon.service';
import { catchError, of } from 'rxjs';

export interface AssignDialogData { couponId: number; couponCode?: string; }

@Component({
  selector: 'app-assign-coupon-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, ReactiveFormsModule, MatListModule, MatCheckboxModule, MatButtonModule],
  template: `
    <h2 style="margin:0 0 12px 0;">Assign Coupon {{data.couponCode ? '['+data.couponCode+']' : ''}}</h2>

    <div *ngIf="loading">Loading users...</div>

    <div *ngIf="!loading">
      <p>Select users to receive this coupon:</p>

      <div *ngIf="users.length === 0">No users found.</div>

      <mat-selection-list [formControl]="selectedUsersControl" *ngIf="users.length > 0">
        <mat-list-option *ngFor="let u of users" [value]="u.userId">
          <div style="display:flex; justify-content:space-between; width:100%;">
            <div>
              <strong>{{ u.username }}</strong>
              <div style="font-size:12px; color:#666;">{{ u.email }}</div>
            </div>
          </div>
        </mat-list-option>
      </mat-selection-list>
    </div>

    <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:12px;">
      <button mat-stroked-button (click)="close()" [disabled]="saving">Cancel</button>
      <button mat-flat-button color="primary" (click)="assign()" [disabled]="saving || (selectedUsersControl.value?.length ?? 0) === 0">
        {{ saving ? 'Assigning...' : 'Assign' }}
      </button>
    </div>
  `,
  styles: []
})
export class AssignCouponDialogComponent implements OnInit {
  users: SimpleUserDto[] = [];
  loading = false;
  saving = false;
  form: FormGroup;
  selectedUsersControl: FormControl;

  constructor(
    private dialogRef: MatDialogRef<AssignCouponDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AssignDialogData,
    private usersSvc: UsersService,
    private couponSvc: CouponService,
    private fb: FormBuilder
  ) {
    // we keep a small form in case you want other fields later, but selection uses its own control
    this.form = this.fb.group({});
    this.selectedUsersControl = new FormControl([]);
  }

  ngOnInit(): void {
    this.loading = true;
    this.usersSvc.getAllSimple().pipe(catchError(() => of([]))).subscribe({
      next: (list) => { this.users = list || []; this.loading = false; },
      error: () => { this.users = []; this.loading = false; }
    });
  }

  assign() {
    const selected: number[] = this.selectedUsersControl.value || [];
    if (!selected || selected.length === 0) return;
    this.saving = true;
    this.couponSvc.assign(this.data.couponId, selected).subscribe({
      next: () => { this.saving = false; this.dialogRef.close({ success: true, assignedCount: selected.length }); },
      error: (err) => { this.saving = false; alert('Assign failed: ' + (err?.error?.message ?? err?.message ?? '')); }
    });
  }

  close() { this.dialogRef.close({ success: false }); }
}