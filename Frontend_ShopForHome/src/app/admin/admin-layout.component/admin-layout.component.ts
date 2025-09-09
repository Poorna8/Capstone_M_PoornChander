import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule
  ],
  template: `
  <mat-sidenav-container class="admin-shell" autosize>

    <!-- Sidebar -->
    <mat-sidenav class="admin-sidenav"
                 mode="side"
                 opened
                 disableClose
                 fixedInViewport
                 [fixedTopGap]="0">
      <div class="brand">ShopForHome</div>

      <mat-nav-list>
        <a mat-list-item routerLink="users" routerLinkActive="active">
          <mat-icon>people</mat-icon><span>User Management</span>
        </a>
        <a mat-list-item routerLink="products" routerLinkActive="active">
          <mat-icon>inventory_2</mat-icon><span>Product Management</span>
        </a>
        <a mat-list-item routerLink="stock" routerLinkActive="active">
          <mat-icon>storefront</mat-icon><span>Stock Management</span>
        </a>
        <a mat-list-item routerLink="reports" routerLinkActive="active">
          <mat-icon>bar_chart</mat-icon><span>Sales Reports</span>
        </a>
        <a mat-list-item routerLink="coupons" routerLinkActive="active">
          <mat-icon>local_offer</mat-icon><span>Discount Coupons</span>
        </a>
      </mat-nav-list>
    </mat-sidenav>

    <!-- Main -->
    <mat-sidenav-content class="admin-main">
      <mat-toolbar class="admin-toolbar">
        <span class="toolbar-title">Admin Panel</span>
        <span class="spacer"></span>

        <!-- Admin Home -->
        <button mat-button (click)="goAdminHome()">
          <mat-icon>home</mat-icon> Admin Home
        </button>

        <!-- Logout -->
        <button mat-button (click)="logout()">
          <mat-icon>logout</mat-icon> Logout
        </button>
      </mat-toolbar>

      <div class="content-area">
        <router-outlet></router-outlet>
      </div>
    </mat-sidenav-content>

  </mat-sidenav-container>
  `,
  styles: [`
  :host { display:block; height:100vh; }
  .admin-shell { height:100vh; background:#fafafa; }
  .admin-sidenav { 
    width:260px; 
    background:#ffffff; 
    color:#333; 
    border-right:1px solid #e0e0e0;
  }
  .admin-sidenav .brand { 
    font-size:20px; 
    font-weight:700; 
    padding:16px; 
    color:#1976d2;
  }
  .admin-main { display:flex; flex-direction:column; height:100vh; }
  .admin-toolbar { 
    position:sticky; 
    top:0; 
    z-index:5; 
    background:#ffffff; 
    border-bottom:1px solid #e0e0e0;
    color:#333;
  }
  .toolbar-title { font-weight:600; font-size:18px; margin-left:8px; }
  .spacer { flex:1 1 auto; }
  .content-area { 
    padding:28px; 
    overflow:auto; 
    min-height:calc(100vh - 64px); 
    background:#f9f9f9; 
  }
  a.mat-list-item.active { 
    background:#e3f2fd; 
    color:#1976d2; 
    border-radius:4px;
  }
  a.mat-list-item mat-icon { margin-right:8px; }
  `]
})
export class AdminLayoutComponent {
  constructor(private router: Router) {}

  goAdminHome() {
    this.router.navigateByUrl('/admin');
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigateByUrl('/');
  }
}
