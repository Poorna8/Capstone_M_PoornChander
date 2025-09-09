// src/app/admin/admin-users.component.ts
import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { AdminUserService,UserAdminDto } from '../../../services/admin-user.service';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatCheckboxModule
  ],
  template: `
  <div class="admin-page">
    <div class="page-top">
      <h1>User Management</h1>
      <button mat-flat-button color="primary" class="add-btn" (click)="startCreate()">
        <mat-icon>person_add</mat-icon>
        Add New User
      </button>
    </div>

    <div class="card">
      <div *ngIf="loading" class="loading-wrap">
        <mat-progress-spinner mode="indeterminate" diameter="38"></mat-progress-spinner>
      </div>

      <div *ngIf="!loading">
        <table mat-table [dataSource]="dataSource" class="mat-elevation-z0 users-table">
          <!-- ID -->
<ng-container matColumnDef="id">
  <th mat-header-cell *matHeaderCellDef>ID</th>
  <td mat-cell *matCellDef="let u">{{ u.userId }}</td>
</ng-container>

          <!-- Username -->
          <ng-container matColumnDef="username">
            <th mat-header-cell *matHeaderCellDef>Username</th>
            <td mat-cell *matCellDef="let u">{{ u.username }}</td>
          </ng-container>

          <!-- Full Name -->
          <ng-container matColumnDef="fullName">
            <th mat-header-cell *matHeaderCellDef>Full Name</th>
            <td mat-cell *matCellDef="let u">{{ (u.firstName || '') + (u.lastName ? ' ' + u.lastName : '') }}</td>
          </ng-container>

          <!-- Email -->
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>Email</th>
            <td mat-cell *matCellDef="let u">{{ u.email }}</td>
          </ng-container>

          <!-- Role -->
          <ng-container matColumnDef="role">
            <th mat-header-cell *matHeaderCellDef>Role</th>
            <td mat-cell *matCellDef="let u">{{ u.role }}</td>
          </ng-container>

          <!-- Active -->
          <ng-container matColumnDef="active">
            <th mat-header-cell *matHeaderCellDef>Active</th>
            <td mat-cell *matCellDef="let u">
              <span class="active-badge" [class.inactive]="!u.isActive">
                <mat-icon>check</mat-icon>
              </span>
            </td>
          </ng-container>

          <!-- Actions -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col">Actions</th>
            <td mat-cell *matCellDef="let u" class="actions-cell">
              <button mat-icon-button color="accent" (click)="editUser(u.userId)" aria-label="Edit">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="confirmDelete(u.userId)" aria-label="Delete">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>

        <div *ngIf="dataSource.data.length === 0" class="empty">No users found.</div>
      </div>
    </div>

    <!-- editor form (kept small) -->
    <div class="editor" *ngIf="editing">
      <h3>{{ editingUserId ? 'Edit User' : 'Create User' }}</h3>
      <form [formGroup]="form" (ngSubmit)="save()" class="editor-form">
        <div class="row">
          <mat-form-field class="col"><mat-label>Username</mat-label><input matInput formControlName="username"></mat-form-field>
          <mat-form-field class="col"><mat-label>Email</mat-label><input matInput formControlName="email"></mat-form-field>
        </div>

        <div class="row">
          <mat-form-field class="col"><mat-label>First Name</mat-label><input matInput formControlName="firstName"></mat-form-field>
          <mat-form-field class="col"><mat-label>Last Name</mat-label><input matInput formControlName="lastName"></mat-form-field>
        </div>

        <div class="row">
          <mat-form-field class="col"><mat-label>Role</mat-label><input matInput formControlName="role"></mat-form-field>
          <mat-checkbox formControlName="isActive">Active</mat-checkbox>
        </div>

        <mat-form-field class="full"><mat-label>Password</mat-label><input matInput type="password" formControlName="password" placeholder="Only fill to set/reset"></mat-form-field>

        <div class="editor-actions">
          <button mat-flat-button color="primary" type="submit" [disabled]="saving">{{ editingUserId ? 'Update' : 'Create' }}</button>
          <button mat-stroked-button type="button" (click)="cancel()">Cancel</button>
        </div>
      </form>
    </div>
  </div>
  `,
  styles: [`
    :host { display:block; padding: 18px; background: #f5f7f8; min-height:100vh; box-sizing:border-box; }
.admin-page { max-width: 980px; margin: 0 auto; }
.page-top { display:flex; justify-content:space-between; align-items:center; margin-bottom: 16px; }
h1 { font-size:26px; margin:0; color:#111827; font-weight:700; }
.add-btn { background: #0d6efd; color: #fff; border-radius: 20px; padding: 8px 12px; height:40px; display:flex; gap:8px; align-items:center; }

.card { background:#fff; padding:14px; border-radius:8px; border:1px solid #eef2f6; }
/* clean table container */
.users-table {
  width:100%;
  max-width:900px;
  margin:0 auto;
  border-collapse: collapse;    /* important: remove gaps between cells */
  border-spacing: 0;            /* ensure no spacing that causes split rows */
  table-layout: fixed;          /* stable column widths */
}

/* header + cell layout */
th.mat-header-cell, td.mat-cell {
  padding: 8px 10px;
  font-size: 13px;
  vertical-align: middle;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* header style */
th.mat-header-cell {
  font-weight:600;
  color:#374151;
  border-bottom: 1px solid #e6e9ed;
  background: transparent;
}

/* Remove individual cell borders — we'll use row separators */
td.mat-cell {
  border: none;
  background: transparent;
  color: #4b5563;
}

/* Each table row is a solid white block with a single top border separator */
/* This avoids internal cell borders and visual breaks */
tr.mat-row {
  background: #ffffff;
  display: table-row;
}

/* add a subtle separator between rows (top border on all rows except first) */
tr.mat-row + tr.mat-row td {
  border-top: 1px solid #eef2f6;
}

/* Column widths and alignment */
.mat-column-id { width:64px; text-align:center; }
.col-id.center { text-align:center; }

.mat-column-username { width:140px; }
.mat-column-email { width:220px; }
.mat-column-fullName { width:160px; }
.mat-column-role { width:110px; }
.mat-column-active { width:80px; text-align:center; }
.mat-column-actions { width:90px; text-align:center; }

.actions-cell { display:flex; justify-content:center; gap:6px; align-items:center; }

/* compact badge */
.active-badge { display:inline-flex; width:26px; height:26px; border-radius:50%; background:#0f172a; color:#fff; align-items:center; justify-content:center; font-size:14px; }
.active-badge.inactive { background:#e7e7ea; color:#9aa0a6; }

.loading-wrap { display:flex; justify-content:center; padding:16px; }
.empty { padding:12px; text-align:center; color:#9ca3af; }

/* editor */
.editor { margin-top:16px; background:#fff; padding:14px; border-radius:8px; border:1px solid #eef2f6; max-width:820px; }
.editor-form { display:flex; flex-direction:column; gap:10px; }
.row { display:flex; gap:10px; }
.row.middle { align-items:center; }
.col { flex:1; }
.full { width:100%; }
.editor-actions { display:flex; gap:10px; margin-top:6px; }

@media (max-width:760px) {
  .admin-page { padding:12px; }
  .row { flex-direction:column; }
  .mat-column-email, .mat-column-fullName { width: 120px; }
}


  `]
})
export class AdminUsersComponent implements OnInit {
  displayedColumns = ['id','username','fullName','email','role','active','actions'];
  dataSource = new MatTableDataSource<UserAdminDto>([]);
  users: UserAdminDto[] = [];
  loading = false;
  saving = false;
  editing = false;
  editingUserId: number | null = null;
  form!: FormGroup;
  error: string | null = null;

  constructor(private svc: AdminUserService, private fb: FormBuilder) {}

  ngOnInit() {
    this.form = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      firstName: [''],
      lastName: [''],
      role: ['User', Validators.required],
      isActive: [true],
      password: ['']
    });
    this.load();
  }

  load() {
    this.loading = true;
    this.svc.getAll().pipe(catchError(() => { this.loading=false; return of([]); }))
      .subscribe(list => {
        this.users = list;
        this.dataSource.data = list;
        this.loading = false;
      });
  }

  startCreate() {
    this.editing = true;
    this.editingUserId = null;
    this.form.reset({ role:'User', isActive:true, firstName:'', lastName:'' });
    this.error = null;
  }

  editUser(id:number) {
    this.svc.get(id).subscribe({
      next: u => {
        this.editing = true;
        this.editingUserId = u.userId;
        this.form.patchValue({
          username: u.username,
          email: u.email,
          firstName: u.firstName || '',
          lastName: u.lastName || '',
          role: u.role || 'User',
          isActive: u.isActive ?? true,
          password: ''
        });
      },
      error: () => alert('Failed to load user')
    });
  }

  cancel() { this.editing=false; this.editingUserId=null; this.error=null; }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.error = null;

    const payload: any = {
      username: this.form.value.username,
      email: this.form.value.email,
      firstName: this.form.value.firstName,
      lastName: this.form.value.lastName,
      role: this.form.value.role,
      isActive: this.form.value.isActive
    };
    const pwd = this.form.value.password;
    if (pwd && pwd.trim()) payload.password = pwd;

    if (this.editingUserId) {
      this.svc.update(this.editingUserId, payload).subscribe({
        next: () => { this.saving=false; this.editing=false; this.load(); },
        error: (err) => { this.saving=false; this.error = err?.error?.message || 'Update failed'; }
      });
    } else {
      if (!payload.password) { this.saving=false; this.error='Password required for new user.'; return; }
      this.svc.create(payload).subscribe({
        next: () => { this.saving=false; this.editing=false; this.load(); },
        error: (err) => { this.saving=false; this.error = err?.error?.message || 'Create failed'; }
      });
    }
  }

  confirmDelete(id:number) {
    if (!confirm('Delete this user?')) return;
    this.svc.delete(id).subscribe({ next: ()=> this.load(), error: ()=> alert('Delete failed') });
  }
}
