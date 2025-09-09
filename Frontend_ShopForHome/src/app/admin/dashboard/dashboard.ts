import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard">
      <h1>Admin Dashboard</h1>
      <p>Admin features will be implemented here</p>
      <!-- in admin dashboard template -->
<a routerLink="/admin/users" mat-button>Manage Users</a>


      <button (click)="logout()">Logout</button>
    </div>
  `,
  styleUrls: ['./dashboard.scss']
})
export class Dashboard {
  logout() {
    localStorage.clear();
    window.location.href = '/login';
  }
}
