// src/app/admin/admin-stock/admin-stock.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminStockService,ProductStockDto,NotificationDto } from '../../../services/admin-stock.service';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin-stock',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule],
  template: `
    <div class="admin-stock">
      <h2>Stock Management</h2>
      <div style="margin-bottom:12px;">
        <button mat-button (click)="load()">Refresh</button>
        <button mat-button (click)="loadLow()">Show Low Stock</button>
      </div>

      <table mat-table [dataSource]="products" class="mat-elevation-z1" *ngIf="products?.length">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Product</th>
          <td mat-cell *matCellDef="let p">{{p.productName}}</td>
        </ng-container>

        <ng-container matColumnDef="stock">
          <th mat-header-cell *matHeaderCellDef>Stock</th>
          <td mat-cell *matCellDef="let p">
            <span [style.color]="p.stock < 10 ? 'red' : 'inherit'">{{p.stock}}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let p">
            <button mat-icon-button (click)="adjust(p.productId, -1)" title="Decrease">-</button>
            <button mat-icon-button (click)="adjust(p.productId, +1)" title="Increase">+</button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="['name','stock','actions']"></tr>
        <tr mat-row *matRowDef="let row; columns: ['name','stock','actions'];"></tr>
      </table>

      <div *ngIf="notifications?.length" style="margin-top:16px;">
        <h3>Notifications</h3>
        <div *ngFor="let n of notifications" style="border-bottom:1px solid #eee; padding:8px 0;">
          <strong>{{n.title}}</strong>
          <div>{{n.message}}</div>
          <div style="font-size:12px; color:gray;">{{n.createdAt | date:'short'}}</div>
          <button mat-button (click)="markRead(n.notificationId)" *ngIf="!n.isRead">Mark read</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-stock { padding: 1rem; }
  `]
})
export class AdminStockComponent implements OnInit {
  products: ProductStockDto[] = [];
  notifications: NotificationDto[] = [];

  constructor(private svc: AdminStockService) {}

  ngOnInit() {
    this.load();
    this.loadNotifications();
  }

  load(): void {
    this.svc.getAll().subscribe((res: ProductStockDto[]) => this.products = res);
  }

  loadLow(): void {
    this.svc.getLow().subscribe((res: ProductStockDto[]) => this.products = res);
  }

  adjust(productId: number, delta: number): void {
    this.svc.adjust(productId, delta).subscribe(() => this.load());
  }

  loadNotifications(): void {
    this.svc.getNotifications().subscribe((res: NotificationDto[]) => this.notifications = res);
  }

  markRead(id: number): void {
    this.svc.markNotificationRead(id).subscribe(() => this.loadNotifications());
  }
}
