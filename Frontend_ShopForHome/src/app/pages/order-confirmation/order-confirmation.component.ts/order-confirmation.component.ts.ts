// pages/order-confirmation/order-confirmation.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-order-confirmation',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="p-4">
    <h2>Order Confirmed </h2>
    <ng-container *ngIf="order; else loading">
      <p>Order ID: <b>{{order.orderId}}</b></p>
      <p>Total: <b>{{order.totalAmount | currency}}</b></p>
      <p>Status: <b>{{order.status}}</b></p>
      <div *ngIf="order.items?.length">
        <h3>Items</h3>
        <ul>
          <li *ngFor="let it of order.items">
            {{it.productName || ('#'+it.productId)}} — Qty: {{it.quantity}} — {{it.price | currency}}
          </li>
        </ul>
      </div>
      <button (click)="goHome()">Continue Shopping</button>
    </ng-container>
    <ng-template #loading>Loading order...</ng-template>
  </div>
  `
})
export class OrderConfirmationComponent implements OnInit {
  orderId!: number;
  order: any;

  constructor(private route: ActivatedRoute, private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.orderId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.orderId) {
      // GET /api/Orders/{id}
      this.http.get(`/api/Orders/${this.orderId}`).subscribe({
        next: (res) => this.order = res,
        error: (err) => console.error('Load order failed', err)
      });
    }
  }

  goHome() { this.router.navigate(['/']); }
}
