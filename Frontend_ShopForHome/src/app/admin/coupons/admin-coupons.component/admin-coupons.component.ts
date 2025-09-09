// src/app/admin/coupons/admin-coupons.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';

import { AssignedUsersDialogComponent } from '../assigned-users-dialog.component/assigned-users-dialog.component';
import { CouponService, CouponDto, CreateCouponDto } from '../../../services/coupon.service';
import { AssignCouponDialogComponent } from '../assign-coupon-dialog.component/assign-coupon-dialog.component';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-admin-coupons',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatDatepickerModule,
    MatNativeDateModule, MatCheckboxModule, MatDialogModule, MatListModule
    // NOTE: do NOT put AssignCouponDialogComponent here (warning: not used in template)
  ],
  template: `
  <div class="page">
    <div class="header">
      <h2>Coupon Management</h2>
      <button mat-flat-button color="primary" (click)="startCreate()">
        <mat-icon>add</mat-icon> Add Coupon
      </button>
    </div>

    <!-- Coupon Table -->
    <div class="card" *ngIf="!editing">
      <table mat-table [dataSource]="dataSource" class="full-table">

        <ng-container matColumnDef="code">
          <th mat-header-cell *matHeaderCellDef>Code</th>
          <td mat-cell *matCellDef="let c">{{ c.couponCode }}</td>
        </ng-container>

        <ng-container matColumnDef="discount">
          <th mat-header-cell *matHeaderCellDef>Discount</th>
          <td mat-cell *matCellDef="let c">
            {{ c.discountPercentage ? c.discountPercentage + '%' : (c.discountAmount | currency) }}
          </td>
        </ng-container>

        <ng-container matColumnDef="expiry">
          <th mat-header-cell *matHeaderCellDef>Expiry</th>
          <td mat-cell *matCellDef="let c">{{ c.expiryDate | date:'shortDate' }}</td>
        </ng-container>

        <ng-container matColumnDef="active">
          <th mat-header-cell *matHeaderCellDef>Active</th>
          <td mat-cell *matCellDef="let c">{{ c.isActive ? 'Yes' : 'No' }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let c" class="actions-cell">
            <!-- View assigned users -->
            <button mat-icon-button title="View assigned users" (click)="viewAssigned(c)"><mat-icon>people</mat-icon></button>

            <!-- Assign to users -->
            <button mat-icon-button title="Assign to users" (click)="openAssignDialog(c)"><mat-icon>mail</mat-icon></button>

            <!-- Edit / Delete -->
            <button mat-icon-button color="accent" (click)="edit(c)"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button color="warn" (click)="delete(c.couponId)"><mat-icon>delete</mat-icon></button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>

      <div *ngIf="dataSource.data.length === 0" class="empty">No coupons found.</div>
    </div>

    <!-- Coupon Editor -->
    <div *ngIf="editing" class="editor card">
      <h3>{{ editingId ? 'Edit Coupon' : 'Create Coupon' }}</h3>
      <form [formGroup]="form" (ngSubmit)="save()">
        <mat-form-field class="full"><mat-label>Coupon Code</mat-label><input matInput formControlName="couponCode"></mat-form-field>

        <div class="row">
          <mat-form-field class="col"><mat-label>Discount %</mat-label><input matInput type="number" formControlName="discountPercentage"></mat-form-field>
          <mat-form-field class="col"><mat-label>Discount Amount</mat-label><input matInput type="number" formControlName="discountAmount"></mat-form-field>
        </div>

        <mat-form-field class="full">
          <mat-label>Expiry Date</mat-label>
          <input matInput [matDatepicker]="picker" formControlName="expiryDate">
          <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
        </mat-form-field>

        <div class="row">
          <mat-form-field class="col"><mat-label>Usage Limit</mat-label><input matInput type="number" formControlName="usageLimit"></mat-form-field>
          <mat-checkbox formControlName="isActive" class="col-checkbox">Active</mat-checkbox>
        </div>

        <div class="actions">
          <button mat-flat-button color="primary" type="submit">{{ editingId ? 'Update' : 'Create' }}</button>
          <button mat-stroked-button type="button" (click)="cancel()">Cancel</button>
        </div>
      </form>
    </div>
  </div>
  `,
  styles: [`
    .page { max-width:1000px; margin:0 auto; padding:16px; }
    .header { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
    .card { background:#fff; padding:12px; border-radius:8px; margin-bottom:12px; }
    .full-table { width:100%; }
    .full { width:100%; }
    .editor .actions { margin-top:12px; display:flex; gap:8px; }
    .row { display:flex; gap:12px; align-items:center; }
    .col { flex:1; }
    .col-checkbox { padding-left:12px; align-self:center; }
    .actions-cell { display:flex; gap:8px; }
    .empty { padding:12px; color:#666; }
  `]
})
export class AdminCouponsComponent implements OnInit {
  cols = ['code','discount','expiry','active','actions'];
  dataSource = new MatTableDataSource<CouponDto>([]);
  editing = false;
  editingId: number | null = null;
  form!: FormGroup;

  constructor(private fb: FormBuilder, private svc: CouponService, private dialog: MatDialog) {}

  ngOnInit() {
    this.form = this.fb.group({
      couponCode: ['', Validators.required],
      discountPercentage: [null],
      discountAmount: [null],
      expiryDate: [null],
      usageLimit: [1, Validators.required],
      isActive: [true]
    });

    this.load();
  }

  load() {
    this.svc.getAll().pipe(catchError(() => of([]))).subscribe(list => this.dataSource.data = list);
  }

  startCreate() {
    this.editing = true;
    this.editingId = null;
    this.form.reset({ couponCode:'', discountPercentage:null, discountAmount:null, expiryDate:null, usageLimit:1, isActive:true });
  }

  edit(c: CouponDto) {
    this.editing = true;
    this.editingId = c.couponId;
    const patch = { ...c, expiryDate: c.expiryDate ? new Date(c.expiryDate) : null };
    this.form.patchValue(patch);
  }

  cancel() {
    this.editing = false;
    this.editingId = null;
  }

  save() {
    if (this.form.invalid) return;
    const dto = this.form.value as CreateCouponDto;

    if (dto.expiryDate instanceof Date) dto.expiryDate = dto.expiryDate.toISOString();

    if (this.editingId) {
      this.svc.update(this.editingId, dto).subscribe(() => { this.cancel(); this.load(); });
    } else {
      this.svc.create(dto).subscribe(() => { this.cancel(); this.load(); });
    }
  }

  delete(id: number) {
    if (!confirm('Delete this coupon?')) return;
    this.svc.delete(id).subscribe(() => this.load());
  }

  openAssignDialog(c: CouponDto) {
    const ref = this.dialog.open(AssignCouponDialogComponent, {
      width: '700px',
      data: { couponId: c.couponId, couponCode: c.couponCode }
    });

    ref.afterClosed().subscribe((res: any) => {
      if (res?.success) {
        alert(`Assigned to ${res.assignedCount} user(s).`);
        this.load();
      }
    });
  }

  // NEW: open the AssignedUsers dialog to view users for this coupon
  viewAssigned(c: CouponDto) {
    const ref = this.dialog.open(AssignedUsersDialogComponent, {
      width: '600px',
      data: { couponId: c.couponId, couponCode: c.couponCode }
    });

    // optional: refresh when the dialog closes if assignments may have changed
    // ref.afterClosed().subscribe(() => this.load());
  }
}
