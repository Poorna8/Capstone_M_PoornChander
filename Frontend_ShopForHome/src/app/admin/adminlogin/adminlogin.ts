import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="page-wrap">
      <mat-card class="login-card">
        <h1 class="title">Welcome Back</h1>
        <p class="subtitle">Sign in to your ShopForHome Admin account</p>

        <form [formGroup]="form" (ngSubmit)="login()" class="form" autocomplete="off" novalidate>
          <!-- Username -->
          <mat-form-field class="full" appearance="outline">
            <mat-label>Username or Email</mat-label>
            <input matInput formControlName="username" autocomplete="username" />
            <mat-icon matSuffix>person</mat-icon>
            <mat-error *ngIf="form.controls['username'].touched && form.controls['username'].invalid">
              Username is required
            </mat-error>
          </mat-form-field>

          <!-- Password -->
          <mat-form-field class="full" appearance="outline">
            <mat-label>Password</mat-label>
            <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password" autocomplete="current-password" />
            <button type="button" mat-icon-button matSuffix (click)="togglePasswordVisibility()" [attr.aria-label]="hidePassword ? 'Show password' : 'Hide password'">
              <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            <mat-error *ngIf="form.controls['password'].touched && form.controls['password'].invalid">
              Password is required
            </mat-error>
          </mat-form-field>

          <!-- Buttons -->
          <div class="btn-wrap">
            <button mat-flat-button color="primary" class="signin-btn" type="submit" [disabled]="loading">
              {{ loading ? 'Signing in...' : 'Sign In' }}
            </button>
            <button mat-stroked-button type="button" (click)="cancel()">Cancel</button>
          </div>

          <!-- Error message -->
          <div *ngIf="error" class="error-text">{{ error }}</div>
        </form>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f7fa;
      padding: 24px;
      box-sizing: border-box;
    }

    .login-card {
      width: 100%;
      max-width: 420px;
      padding: 32px;
      border-radius: 12px;
      box-shadow: 0 6px 20px rgba(0,0,0,0.08);
      background: #fff;
    }

    .title {
      margin: 0;
      text-align: center;
      font-size: 24px;
      font-weight: 600;
      color: #111827;
    }

    .subtitle {
      margin: 8px 0 24px;
      text-align: center;
      color: #6b7280;
      font-size: 14px;
    }

    .form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .full { width: 100%; }

    .btn-wrap {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-top: 8px;
    }

    .signin-btn {
      flex: 1;
      height: 46px;
      font-weight: 600;
      border-radius: 8px;
    }

    .error-text {
      margin-top: 12px;
      color: #b91c1c;
      font-size: 13px;
      text-align: center;
    }

    @media (max-width: 480px) {
      .login-card { padding: 20px; }
      .btn-wrap { flex-direction: column; }
      .signin-btn { width: 100%; }
    }
  `]
})
export class AdminLoginComponent {
  form: FormGroup;
  loading = false;
  error: string | null = null;
  hidePassword = true;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }

  login() {
    this.error = null;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const creds = { username: this.form.value.username, password: this.form.value.password };

    this.auth.login(creds).subscribe({
      next: (res) => {
        this.loading = false;
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        const role = (res.user?.role || '').toLowerCase();
        if (role === 'admin') {
          this.router.navigate(['/admin']);
        } else {
          this.auth.logout();
          this.error = 'Access denied. Not an admin account.';
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Login failed. Check credentials.';
        console.error('Admin login error', err);
      }
    });
  }

  cancel() {
    this.router.navigate(['/']);
  }
}
