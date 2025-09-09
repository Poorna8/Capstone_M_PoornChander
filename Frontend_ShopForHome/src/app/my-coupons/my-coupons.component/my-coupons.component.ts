import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { CouponService, CouponDto } from '../../services/coupon.service';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-my-coupons',
  standalone: true,
  imports: [CommonModule, MatListModule, MatCardModule],
  template: `
    <div class="page" style="max-width:800px;margin:0 auto;padding:16px;">
      <h2>My Coupons</h2>

      <div *ngIf="loading">Loading...</div>

      <div *ngIf="!loading && coupons.length === 0" class="empty">You have no coupons.</div>

      <mat-card *ngFor="let c of coupons" style="margin-bottom:12px;">
        <mat-card-title>{{ c.couponCode }}</mat-card-title>
        <mat-card-content>
          <div>
            <strong>Discount:</strong>
            {{ c.discountPercentage ? (c.discountPercentage + '%') : (c.discountAmount | currency) }}
          </div>
          <div><strong>Expiry:</strong> {{ c.expiryDate | date:'shortDate' }}</div>
          <div><strong>Active:</strong> {{ c.isActive ? 'Yes' : 'No' }}</div>
          <div><strong>Remaining usage:</strong> {{ c.usageLimit }}</div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class MyCouponsComponent implements OnInit {
  coupons: CouponDto[] = [];
  loading = false;

  constructor(private couponSvc: CouponService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.couponSvc.getMyCoupons().pipe(catchError(() => of([]))).subscribe(list => {
      this.coupons = list || [];
      this.loading = false;
    }, () => this.loading = false);
  }
}
