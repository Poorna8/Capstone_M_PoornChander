// src/app/admin/admin-reports.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportService, SalesReportDto, ProductSalesDto, CategorySalesDto } from '../../services/report.service';
import { FormGroup, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
  <div class="page">
    <div class="header">
      <h2>Sales Reports</h2>
      <div class="controls">
        <form [formGroup]="form" class="filter-form" (ngSubmit)="generate()">
          <mat-form-field appearance="outline"><mat-label>Start Date</mat-label>
            <input matInput [matDatepicker]="startPicker" formControlName="startDate" placeholder="Start date">
            <mat-datepicker-toggle matSuffix [for]="startPicker"></mat-datepicker-toggle>
            <mat-datepicker #startPicker></mat-datepicker>
          </mat-form-field>

          <mat-form-field appearance="outline"><mat-label>End Date</mat-label>
            <input matInput [matDatepicker]="endPicker" formControlName="endDate" placeholder="End date">
            <mat-datepicker-toggle matSuffix [for]="endPicker"></mat-datepicker-toggle>
            <mat-datepicker #endPicker></mat-datepicker>
          </mat-form-field>

          <button mat-flat-button color="primary" type="submit" [disabled]="loading">Generate</button>
          <button mat-stroked-button type="button" (click)="exportCsv()" [disabled]="!report">Export CSV</button>
        </form>
      </div>
    </div>

    <div *ngIf="loading" class="loading"><mat-progress-spinner mode="indeterminate"></mat-progress-spinner></div>

    <div *ngIf="report" class="report">
      <div class="summary">
        <div class="card">
          <div class="title">Total Revenue</div>
          <div class="value">{{ report.totalRevenue | currency }}</div>
        </div>
        <div class="card">
          <div class="title">Total Orders</div>
          <div class="value">{{ report.totalOrders }}</div>
        </div>
        <div class="card">
          <div class="title">Total Products Sold</div>
          <div class="value">{{ report.totalProductsSold }}</div>
        </div>
      </div>

      <section class="section">
        <h3>Top Selling Products</h3>
        <table mat-table [dataSource]="report.topSellingProducts" class="mat-elevation-z1">
          <ng-container matColumnDef="rank">
            <th mat-header-cell *matHeaderCellDef>#</th>
            <td mat-cell *matCellDef="let e; let i = index">{{ i + 1 }}</td>
          </ng-container>
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Product</th>
            <td mat-cell *matCellDef="let e">{{ e.productName }}</td>
          </ng-container>
          <ng-container matColumnDef="qty">
            <th mat-header-cell *matHeaderCellDef>Qty Sold</th>
            <td mat-cell *matCellDef="let e">{{ e.quantitySold }}</td>
          </ng-container>
          <ng-container matColumnDef="rev">
            <th mat-header-cell *matHeaderCellDef>Revenue</th>
            <td mat-cell *matCellDef="let e">{{ e.revenue | currency }}</td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="productCols"></tr>
          <tr mat-row *matRowDef="let row; columns: productCols;"></tr>
        </table>
        <div *ngIf="!report.topSellingProducts?.length" class="empty">No products sold in the selected period.</div>
      </section>

      <section class="section">
        <h3>Category-wise Sales</h3>
        <table mat-table [dataSource]="report.categoryWiseSales" class="mat-elevation-z1">
          <ng-container matColumnDef="category">
            <th mat-header-cell *matHeaderCellDef>Category</th>
            <td mat-cell *matCellDef="let e">{{ e.categoryName }}</td>
          </ng-container>
          <ng-container matColumnDef="qtyC">
            <th mat-header-cell *matHeaderCellDef>Qty Sold</th>
            <td mat-cell *matCellDef="let e">{{ e.quantitySold }}</td>
          </ng-container>
          <ng-container matColumnDef="revC">
            <th mat-header-cell *matHeaderCellDef>Revenue</th>
            <td mat-cell *matCellDef="let e">{{ e.revenue | currency }}</td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="categoryCols"></tr>
          <tr mat-row *matRowDef="let row; columns: categoryCols;"></tr>
        </table>
        <div *ngIf="!report.categoryWiseSales?.length" class="empty">No category sales data for this period.</div>
      </section>
    </div>

    <div *ngIf="error" class="error">{{ error }}</div>
  </div>
  `,
  styles: [`
    .page { max-width: 1100px; margin: 0 auto; padding: 16px; }
    .header { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:12px; }
    .filter-form { display:flex; gap:12px; align-items:center; flex-wrap:wrap; }
    mat-form-field { width: 220px; }
    .loading { display:flex; justify-content:center; padding:12px; }
    .summary { display:flex; gap:12px; margin:14px 0; }
    .card { background:white; padding:12px; border-radius:8px; box-shadow: 0 1px 4px rgba(0,0,0,0.05); min-width:150px; text-align:center; }
    .card .title { font-size:13px; color:#666; }
    .card .value { font-size:20px; font-weight:600; margin-top:6px; }
    .section { margin-top:18px; }
    table { width:100%; margin-top:8px; border-collapse:collapse; }
    .empty { color:#666; padding:8px; }
    .error { color:#b00020; margin-top:8px; }
  `]
})
export class AdminReportsComponent implements OnInit {
  form: FormGroup;
  loading = false;
  report: SalesReportDto | null = null;
  error: string | null = null;

  productCols = ['rank', 'name', 'qty', 'rev'];
  categoryCols = ['category', 'qtyC', 'revC'];

  constructor(private svc: ReportService, private fb: FormBuilder) {
    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - 30); // default last 30 days
    this.form = this.fb.group({
      startDate: [start, Validators.required],
      endDate: [today, Validators.required]
    });
  }

  ngOnInit(): void {
    // optionally generate initial report:
    // this.generate();
  }

  generate(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error = null;
    this.report = null;

    const start = this.form.value.startDate as Date;
    const end = this.form.value.endDate as Date;

    this.svc.getSalesReport(start, end).subscribe({
      next: (r) => { this.report = r; this.loading = false; },
      error: (err) => { this.error = err?.error?.message || 'Failed to load report'; this.loading = false; }
    });
  }

  exportCsv(): void {
    if (!this.report) return;

    // Build CSV rows: header + product rows + category rows
    const rows: string[] = [];
    rows.push(`StartDate,${this.report.startDate}`);
    rows.push(`EndDate,${this.report.endDate}`);
    rows.push(`TotalRevenue,${this.report.totalRevenue}`);
    rows.push(`TotalOrders,${this.report.totalOrders}`);
    rows.push(`TotalProductsSold,${this.report.totalProductsSold}`);
    rows.push('');
    rows.push('TopSellingProducts');
    rows.push('ProductId,ProductName,QuantitySold,Revenue');

    (this.report.topSellingProducts || []).forEach(p => {
      rows.push([p.productId, `"${p.productName.replace(/"/g,'""')}"`, p.quantitySold, p.revenue].join(','));
    });

    rows.push('');
    rows.push('CategoryWiseSales');
    rows.push('CategoryId,CategoryName,QuantitySold,Revenue');
    (this.report.categoryWiseSales || []).forEach(c => {
      rows.push([c.categoryId, `"${c.categoryName.replace(/"/g,'""')}"`, c.quantitySold, c.revenue].join(','));
    });

    const csv = rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const fileName = `sales-report_${formatDate(this.report.startDate, 'yyyyMMdd', 'en-US')}_${formatDate(this.report.endDate, 'yyyyMMdd', 'en-US')}.csv`;
    a.download = fileName;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
