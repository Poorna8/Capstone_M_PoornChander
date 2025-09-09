// src/app/services/report.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProductSalesDto {
  productId: number;
  productName: string;
  quantitySold: number;
  revenue: number;
}

export interface CategorySalesDto {
  categoryId: number;
  categoryName: string;
  quantitySold: number;
  revenue: number;
}

export interface SalesReportDto {
  startDate: string;
  endDate: string;
  totalRevenue: number;
  totalOrders: number;
  totalProductsSold: number;
  topSellingProducts: ProductSalesDto[];
  categoryWiseSales: CategorySalesDto[];
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  private base = 'http://localhost:5292/api/reports';

  constructor(private http: HttpClient) {}

  getSalesReport(startDate: Date | string, endDate: Date | string): Observable<SalesReportDto> {
    const params = new HttpParams()
      .set('startDate', (startDate instanceof Date) ? startDate.toISOString() : startDate)
      .set('endDate', (endDate instanceof Date) ? endDate.toISOString() : endDate);

    return this.http.get<SalesReportDto>(`${this.base}/sales`, { params });
  }
}
