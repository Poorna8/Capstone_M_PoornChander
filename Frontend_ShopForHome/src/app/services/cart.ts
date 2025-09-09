import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { CouponDto } from './coupon.service';

/* --- DTOs / Interfaces --- */
export interface AddToCartDto {
  productId: number;
  quantity: number;
}

export interface CartItemDto {
  cartId: number;
  userId: number;
  productId: number;
  productName?: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface CreateOrderDto {
  couponId?: number; // optional
}

export interface OrderItemDto {
  orderItemId: number;
  productId: number;
  productName?: string;
  quantity: number;
  price: number;
}

export interface OrderResponseDto {
  orderId: number;
  userId: number;
  orderDate: string; // ISO
  totalAmount: number;
  status: string;
  items?: OrderItemDto[];
}

/* -------------------------- */

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartApiUrl = 'http://localhost:5292/api/Cart';
  private ordersApiUrl = 'http://localhost:5292/api/Orders';

  private appliedCouponSubject = new BehaviorSubject<CouponDto | null>(null);
  appliedCoupon$ = this.appliedCouponSubject.asObservable();

  constructor(private http: HttpClient) {
    // Optionally restore from localStorage
    const saved = localStorage.getItem('appliedCoupon');
    if (saved) {
      try { this.appliedCouponSubject.next(JSON.parse(saved)); } catch {}
    }
  }
   setAppliedCoupon(coupon: CouponDto | null) {
    this.appliedCouponSubject.next(coupon);
    if (coupon) localStorage.setItem('appliedCoupon', JSON.stringify(coupon));
    else localStorage.removeItem('appliedCoupon');
  }
  
  getAppliedCoupon(): CouponDto | null {
    return this.appliedCouponSubject.getValue();
  }
  // Cart APIs
  getCartItems(): Observable<CartItemDto[]> {
    return this.http.get<CartItemDto[]>(this.cartApiUrl);
  }

  addToCart(productId: number, quantity: number = 1): Observable<CartItemDto> {
    const body: AddToCartDto = { productId, quantity };
    return this.http.post<CartItemDto>(this.cartApiUrl, body);
  }

  updateCartItem(cartId: number, quantity: number): Observable<CartItemDto> {
    return this.http.put<CartItemDto>(`${this.cartApiUrl}/${cartId}`, { quantity });
  }

  removeFromCart(cartId: number): Observable<void> {
    return this.http.delete<void>(`${this.cartApiUrl}/${cartId}`);
  }

  clearCart(): Observable<void> {
    return this.http.delete<void>(`${this.cartApiUrl}/clear`);
  }

  // Order APIs
  createOrder(dto: CreateOrderDto = {}): Observable<OrderResponseDto> {
    return this.http.post<OrderResponseDto>(this.ordersApiUrl, dto);
  }

  checkout(dto: CreateOrderDto = {}): Observable<OrderResponseDto> {
    return this.http.post<OrderResponseDto>(`${this.cartApiUrl}/checkout`, dto);
  }

  getOrderById(orderId: number): Observable<OrderResponseDto> {
    return this.http.get<OrderResponseDto>(`${this.ordersApiUrl}/${orderId}`);
  }
}
