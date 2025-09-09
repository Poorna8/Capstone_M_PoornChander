import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CartItemDto {
  productId: number;
  quantity: number;
}

export interface CreateOrderDto {
  userId: number;
  items: CartItemDto[];
  couponId?: number | null;
  shippingAddress?: string;
  paymentMethod?: string;
}

export interface OrderResultDto {
  orderId: number;
  totalAmount: number;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private base = '/api/orders';

  constructor(private http: HttpClient) {}

  placeOrder(dto: CreateOrderDto): Observable<OrderResultDto> {
    return this.http.post<OrderResultDto>(this.base, dto);
  }

  getOrderById(id: number): Observable<any> {
    return this.http.get<any>(`${this.base}/${id}`);
  }
}
