// src/app/admin/products/admin-products.component/admin-products.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ProductService, ProductDto, CreateProductDto, UpdateProductDto } from '../../../services/product';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
<div class="admin-products">
  <div class="top">
    <h2>Product Management</h2>
    <div class="controls">
      <button type="button" (click)="newProduct()">Add New Product</button>
      <input type="file" accept=".csv,text/csv" (change)="onBulkFileSelected($event)" />
      <button type="button" (click)="uploadBulk()" [disabled]="!bulkFile || uploadingBulk">Upload CSV</button>
      <button type="button" (click)="downloadCsvTemplate()">Download template</button>
    </div>
  </div>

  <table *ngIf="products?.length" class="product-table">
    <thead>
      <tr><th>Name</th><th>Price</th><th>Stock</th><th>Category</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <tr *ngFor="let p of products">
        <td>{{p.productName}}</td>
        <td>{{p.price | currency}}</td>
        <td>{{p.stock}}</td>
        <td>{{p.categoryName}}</td>
        <td>
          <button type="button" (click)="edit(p)">Edit</button>
          <button type="button" (click)="remove(p)">Delete</button>
        </td>
      </tr>
    </tbody>
  </table>

  <div *ngIf="!products?.length" class="empty">No products found.</div>

  <div class="form" *ngIf="showForm">
    <h3>{{ editing ? 'Edit Product' : 'Add Product' }}</h3>

    <form [formGroup]="form" (ngSubmit)="save()">
      <label>
        Product Name
        <input formControlName="productName" />
      </label>
      <div class="error" *ngIf="form.get('productName')?.touched && form.get('productName')?.invalid">
        Name is required
      </div>

      <label>
        Description
        <textarea formControlName="description"></textarea>
      </label>

      <label>
        Price
        <input type="number" formControlName="price" />
      </label>
      <div class="error" *ngIf="form.get('price')?.touched && form.get('price')?.invalid">
        Price must be >= 0
      </div>

      <label>
        Stock
        <input type="number" formControlName="stock" />
      </label>
      <div class="error" *ngIf="form.get('stock')?.touched && form.get('stock')?.invalid">
        Stock must be >= 0
      </div>

      <label>
        CategoryId
        <input type="number" formControlName="categoryId" />
      </label>
      <div class="error" *ngIf="form.get('categoryId')?.touched && form.get('categoryId')?.invalid">
        Category is required
      </div>

      <label>
        Image URL
        <input formControlName="imageUrl" />
      </label>

      <div class="buttons">
        <button type="submit" [disabled]="saving">{{ editing ? 'Update' : 'Save' }}</button>
        <button type="button" (click)="cancel()" [disabled]="saving">Cancel</button>
      </div>
    </form>

    <div *ngIf="error" class="error-block">{{ error }}</div>
  </div>

  <div *ngIf="bulkResult" class="bulk-result">
    <p><strong>Created:</strong> {{ bulkResult.created }} / {{ bulkResult.totalRows }}</p>
    <div *ngIf="bulkResult.errors?.length">
      <p><strong>Errors:</strong></p>
      <ul><li *ngFor="let e of bulkResult.errors">{{ e }}</li></ul>
    </div>
  </div>
</div>
  `,
  styles: [`
.admin-products { padding: 16px; max-width: 1000px; margin: 0 auto; font-family: Arial, Helvetica, sans-serif; }
.top { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:12px; }
.controls { display:flex; gap:8px; align-items:center; }
.product-table { width:100%; border-collapse: collapse; margin-bottom:12px; }
.product-table th, .product-table td { border:1px solid #e6e6e6; padding:8px 10px; text-align:left; }
.form { background:#fafafa; padding:12px; border-radius:6px; margin-top:12px; }
.form label { display:block; margin-bottom:8px; }
.form input, .form textarea { width:100%; padding:6px; margin-top:4px; box-sizing:border-box; }
.buttons { margin-top:12px; display:flex; gap:8px; }
.error { color:#b00020; font-size:13px; margin-top:4px; }
.error-block { margin-top:8px; color:#b00020; }
.bulk-result { margin-top:12px; background:#fffbe6; padding:8px; border-radius:6px; }
.empty { color:#666; padding:12px; }
  `]
})
export class AdminProductsComponent implements OnInit {
  products: ProductDto[] = [];
  showForm = false;
  editing = false;
  editingId: number | null = null;

  form!: FormGroup; // initialize in ngOnInit()
  saving = false;
  error: string | null = null;

  // bulk upload
  bulkFile: File | null = null;
  uploadingBulk = false;
  bulkResult: { created: number; totalRows?: number; errors?: string[] } | null = null;

  constructor(private svc: ProductService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      productName: ['', Validators.required],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      categoryId: [undefined, Validators.required],
      imageUrl: ['']
    });

    this.load();
  }

  load(): void {
    this.svc.getAllAdmin().pipe(catchError(() => of([]))).subscribe({
      next: (list) => { this.products = list || []; },
      error: (err) => { console.error(err); alert('Failed to load products'); this.products = []; }
    });
  }

  newProduct(): void {
    this.showForm = true;
    this.editing = false;
    this.editingId = null;
    this.error = null;
    this.form.reset({ productName: '', description: '', price: 0, stock: 0, categoryId: undefined, imageUrl: '' });
  }

  edit(p: ProductDto): void {
    this.showForm = true;
    this.editing = true;
    this.editingId = p.productId;
    this.error = null;

    this.form.patchValue({
      productName: p.productName ?? '',
      description: p.description ?? '',
      price: p.price ?? 0,
      stock: p.stock ?? 0,
      categoryId: (p.categoryId !== undefined && p.categoryId !== null) ? p.categoryId : undefined,
      imageUrl: p.imageUrl ?? ''
    });

    setTimeout(() => document.querySelector('.form')?.scrollIntoView({ behavior: 'smooth' }), 100);
  }

  remove(p: ProductDto): void {
    if (!confirm(`Delete product "${p.productName}"?`)) return;
    this.svc.delete(p.productId).subscribe({
      next: () => this.load(),
      error: (err) => { console.error(err); alert('Delete failed'); }
    });
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.error = null;

    const val = this.form.value;
    // Normalize payloads
    const dtoCreate: CreateProductDto = {
      productName: String(val.productName),
      description: val.description || undefined,
      price: Number(val.price) || 0,
      stock: Number(val.stock) || 0,
      categoryId: Number(val.categoryId),
      imageUrl: val.imageUrl || null
    };

    if (this.editing && this.editingId) {
      const dtoUpdate: UpdateProductDto = {
        productName: dtoCreate.productName,
        description: dtoCreate.description,
        price: dtoCreate.price,
        stock: dtoCreate.stock,
        categoryId: dtoCreate.categoryId,
        imageUrl: dtoCreate.imageUrl,
        rating: 0,
        isActive: true
      };

      this.svc.update(this.editingId, dtoUpdate).subscribe({
        next: () => { this.saving = false; this.showForm = false; this.load(); },
        error: (err) => { this.saving = false; this.error = err?.error?.message || 'Update failed'; }
      });
    } else {
      this.svc.create(dtoCreate).subscribe({
        next: () => { this.saving = false; this.showForm = false; this.load(); },
        error: (err) => { this.saving = false; this.error = err?.error?.message || 'Create failed'; }
      });
    }
  }

  cancel(): void {
    this.showForm = false;
    this.editing = false;
    this.editingId = null;
    this.error = null;
  }

  // BULK CSV upload helpers
  onBulkFileSelected(e: Event): void {
    const input = e.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) { this.bulkFile = null; return; }
    this.bulkFile = input.files[0];
  }

  uploadBulk(): void {
    if (!this.bulkFile) { alert('Select CSV file first'); return; }
    if (!confirm('Upload CSV?')) return;

    this.uploadingBulk = true;
    this.bulkResult = null;

    this.svc.bulkUploadCsv(this.bulkFile).subscribe({
      next: (res) => {
        this.uploadingBulk = false;
        this.bulkResult = res;
        this.load();
      },
      error: (err) => {
        this.uploadingBulk = false;
        const msg = err?.error?.message || 'Upload failed';
        alert(msg);
      }
    });
  }

  downloadCsvTemplate(): void {
    const blob = this.svc.downloadTemplate();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
