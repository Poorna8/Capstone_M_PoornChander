import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  FormGroup
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';

import { CartService } from '../../../services/cart';
import { OrderService, CreateOrderDto } from '../../../services/order.service';
import { AuthService } from '../../../services/auth';
import { HttpClient } from '@angular/common/http';

interface CouponDto {
  couponId: number;
  couponCode: string;
  discountPercentage?: number | null;
  discountAmount?: number | null;
  expiryDate?: string | null;
  isActive: boolean;
  usageLimit: number;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSnackBarModule,
    MatSelectModule
  ],
  template: `
    <mat-card class="checkout-card">
      <h2>Checkout</h2>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <mat-form-field appearance="fill" class="full">
          <mat-label>Shipping Address</mat-label>
          <input matInput formControlName="shippingAddress" placeholder="Street, City, State, ZIP">
        </mat-form-field>

        <mat-form-field appearance="fill" class="full">
          <mat-label>Payment Method</mat-label>
          <input matInput formControlName="paymentMethod" placeholder="COD or Card">
        </mat-form-field>

        <div class="coupon-section" *ngIf="coupons?.length">
          <mat-form-field appearance="fill" class="full">
            <mat-label>Available Coupons (My Coupons)</mat-label>
            <mat-select [value]="appliedCoupon?.couponId ?? null" (selectionChange)="onCouponSelect($event.value)" >
              <mat-option [value]="null">— No coupon —</mat-option>
              <mat-option *ngFor="let c of coupons" [value]="c.couponId" [disabled]="!isCouponValid(c)">
                {{ c.couponCode }} 
                <span style="color: gray; font-size: 0.9em;">
                  &nbsp;({{ c.discountPercentage ? (c.discountPercentage + '%') : (c.discountAmount | currency) }})
                </span>
              </mat-option>
            </mat-select>
          </mat-form-field>

          <div *ngIf="appliedCoupon" class="applied">
            Applied: <strong>{{ appliedCoupon.couponCode }}</strong>
            <button mat-button type="button" (click)="removeCoupon()">Remove</button>
          </div>
        </div>

        <div class="summary">
          <p>Items: {{ totalItems }}</p>
          <p>Subtotal: ₹{{ totalPrice | number:'1.2-2' }}</p>
          <p *ngIf="discountAmount > 0">Discount: -₹{{ discountAmount | number:'1.2-2' }}</p>
          <p class="total">Total: ₹{{ (totalPrice - discountAmount) | number:'1.2-2' }}</p>
        </div>

        <div class="actions">
          <button mat-raised-button color="primary" type="submit" [disabled]="loading || cartItems.length===0">
            {{ loading ? 'Placing order...' : 'Place Order' }}
          </button>

          <button mat-button type="button" (click)="goBack()">Back to Cart</button>
        </div>
      </form>

      <div *ngIf="!coupons?.length" style="margin-top:12px; color:gray">
        No coupons available.
      </div>
    </mat-card>
  `,
  styles: [`
    .checkout-card { max-width:720px; margin:24px auto; padding:20px; }
    .full { width:100%; }
    .summary { margin: 16px 0; }
    .total { font-weight: 700; font-size: 1.1rem; }
    .actions { display:flex; gap:12px; align-items:center; }
    .coupon-section { margin-top:12px; }
    .applied { margin-top:8px; }
  `]
})
export class CheckoutComponent implements OnInit {
  form!: FormGroup;

  cartItems: any[] = [];
  totalItems = 0;
  totalPrice = 0;
  loading = false;

  // coupons & applied coupon
  coupons: CouponDto[] = [];
  appliedCoupon: CouponDto | null = null;
  discountAmount = 0;

  // backend coupon endpoint base (adjust if you use environment)
  private couponsApi = '/api/Coupons';

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private http: HttpClient
  ) {
    this.form = this.fb.group({
      shippingAddress: this.fb.control('', { nonNullable: true, validators: [Validators.required] }),
      paymentMethod: this.fb.control('COD', { nonNullable: true, validators: [Validators.required] })
    });
  }
  

  ngOnInit(): void {
    this.loadCart();
    this.loadMyCoupons();
  }

  loadCart() {
    this.cartService.getCartItems().subscribe({
      next: (items) => {
        this.cartItems = items || [];
        this.totalItems = this.cartItems.reduce((s, i) => s + i.quantity, 0);
        this.totalPrice = this.cartItems.reduce((s, i) => s + (i.price * i.quantity), 0);
        // recompute discount when cart changes
        this.recomputeDiscount();
      },
      error: () => {
        this.cartItems = [];
        this.totalItems = 0;
        this.totalPrice = 0;
        this.discountAmount = 0;
      }
    });
  }

  // fetch coupons assigned to current user
  loadMyCoupons(): void {
    this.http.get<CouponDto[]>(`${this.couponsApi}/my-coupons`).subscribe({
      next: (res) => {
        this.coupons = res || [];
      },
      error: (err) => {
        console.error('Failed to load coupons', err);
        this.coupons = [];
      }
    });
  }

  // called when user selects a coupon from dropdown
  onCouponSelect(couponId: number | null): void {
    if (!couponId) {
      this.removeCoupon();
      return;
    }
    const c = this.coupons.find(x => x.couponId === couponId) ?? null;
    if (!c) {
      this.snackBar.open('Selected coupon not found', 'Close', { duration: 2500 });
      return;
    }
    // basic validation client-side (expiry/active)
    if (!this.isCouponValid(c)) {
      this.snackBar.open('This coupon is no longer valid', 'Close', { duration: 2500 });
      return;
    }
    this.appliedCoupon = c;
    this.recomputeDiscount();
    this.snackBar.open(`Coupon ${c.couponCode} applied`, 'Close', { duration: 2000 });
  }

  removeCoupon(): void {
    this.appliedCoupon = null;
    this.discountAmount = 0;
  }

  isCouponValid(c: CouponDto): boolean {
    if (!c) return false;
    if (!c.isActive) return false;
    if (c.expiryDate) {
      const exp = new Date(c.expiryDate);
      if (exp <= new Date()) return false;
    }
    if (c.usageLimit <= 0) return false;
    return true;
  }

  recomputeDiscount(): void {
    if (!this.appliedCoupon) {
      this.discountAmount = 0;
      return;
    }
    const c = this.appliedCoupon;
    let discount = 0;
    if (c.discountPercentage && c.discountPercentage > 0) {
      discount = (c.discountPercentage / 100) * this.totalPrice;
    } else if (c.discountAmount && c.discountAmount > 0) {
      discount = c.discountAmount;
    }
    // don't allow discount > subtotal
    if (discount > this.totalPrice) discount = this.totalPrice;
    this.discountAmount = Math.round((discount + Number.EPSILON) * 100) / 100;
  }

  goBack() {
    this.router.navigate(['/cart']);
  }

  onSubmit() {
    if (this.form.invalid) {
      this.snackBar.open('Please fill shipping address and choose payment method', 'Close', { duration: 3000 });
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user) {
      this.snackBar.open('Please login to place the order', 'Close', { duration: 2500 });
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' }});
      return;
    }

    if (!this.cartItems || this.cartItems.length === 0) {
      this.snackBar.open('Your cart is empty', 'Close', { duration: 2500 });
      return;
    }

    const shipping = this.form.get('shippingAddress')!.value as string;
    const payment = this.form.get('paymentMethod')!.value as string;

    // Create DTO matching backend CreateOrderDto (include optional couponId)
    const dto: CreateOrderDto = {
      userId: user.userId,
      items: this.cartItems.map(i => ({ productId: i.productId, quantity: i.quantity })),
      shippingAddress: shipping,
      paymentMethod: payment,
      couponId: this.appliedCoupon ? this.appliedCoupon.couponId : undefined
    };

    this.loading = true;
    this.orderService.placeOrder(dto).subscribe({
      next: (res) => {
        this.loading = false;
        // Clear cart server-side if available
        const navigateToConfirmation = () => this.router.navigate(['/order-confirmation', res.orderId]);

        if ((this.cartService as any).clearCart) {
          (this.cartService as any).clearCart().subscribe({
            next: () => navigateToConfirmation(),
            error: () => navigateToConfirmation()
          });
        } else {
          // fallback: remove items individually
          this.cartService.getCartItems().subscribe(items => {
            const ids = (items || []).map((it: any) => it.cartId);
            ids.forEach((id: number) => this.cartService.removeFromCart(id).subscribe());
            navigateToConfirmation();
          }, () => navigateToConfirmation());
        }
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message ?? err?.error ?? 'Failed to place order. Please try again';
        this.snackBar.open(msg, 'Close', { duration: 4000 });
      }
    });
  }
}
