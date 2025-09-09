// src/app/services/coupon.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CouponDto {
  couponId: number;
  couponCode: string;
  discountPercentage?: number;
  discountAmount?: number;
  expiryDate?: string;
  isActive: boolean;
  usageLimit: number;
}

export interface CreateCouponDto {
  couponCode: string;
  discountPercentage?: number;
  discountAmount?: number;
  expiryDate?: Date | string | null;
  usageLimit: number;
  isActive?: boolean;
}

@Injectable({ providedIn: 'root' })
export class CouponService {
  private base = 'http://localhost:5292/api/coupons';

  constructor(private http: HttpClient) {}

  getAll(): Observable<CouponDto[]> { return this.http.get<CouponDto[]>(this.base); }
  get(id: number) { return this.http.get<CouponDto>(`${this.base}/${id}`); }
  create(dto: CreateCouponDto) { return this.http.post<CouponDto>(this.base, dto); }
  update(id: number, dto: CreateCouponDto) { return this.http.put<CouponDto>(`${this.base}/${id}`, dto); }
  delete(id: number) { return this.http.delete<void>(`${this.base}/${id}`); }

  assign(couponId: number, userIds: number[]) {
    return this.http.post(`${this.base}/assign`, { couponId, userIds });
  }

  getMyCoupons(): Observable<CouponDto[]> {
    return this.http.get<CouponDto[]>(`${this.base}/my-coupons`);
  }

  validate(code: string) {
    return this.http.post<{ isValid: boolean }>(`${this.base}/validate/${code}`, {});
  }
}
