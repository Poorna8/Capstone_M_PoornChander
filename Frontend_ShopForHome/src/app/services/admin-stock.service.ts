// src/app/services/admin-stock.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProductStockDto {
  productId: number;
  productName: string;
  stock: number;
  price: number;
  imageUrl?: string;
}

export interface NotificationDto {
  notificationId: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminStockService {
  private base = 'http://localhost:5292/api/admin/stock';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ProductStockDto[]> {
    return this.http.get<ProductStockDto[]>(this.base);
  }

  getLow(threshold = 10): Observable<ProductStockDto[]> {
    return this.http.get<ProductStockDto[]>(`${this.base}/low?threshold=${threshold}`);
  }

  adjust(productId: number, delta: number) {
    // sends { delta: number } body
    return this.http.put<ProductStockDto>(`${this.base}/${productId}/adjust`, { delta });
  }

  getNotifications(): Observable<NotificationDto[]> {
    return this.http.get<NotificationDto[]>(`${this.base}/notifications`);
  }

  markNotificationRead(id: number) {
    return this.http.put(`${this.base}/notifications/${id}/read`, null);
  }
}
