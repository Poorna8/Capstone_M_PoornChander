import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';
import { ProductCard } from '../../components/product-card/product-card';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ProductCard
  ],
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.scss']
})
export class ProductListComponent implements OnInit {
  categories: any[] = [];
  products: any[] = [];
  loadingCategories = false;
  loadingProducts = false;
  selectedCategoryId: number | null = null;

  searchTerm: string = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  minRating: number | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();

    combineLatest([this.route.paramMap, this.route.queryParamMap]).subscribe({
      next: ([p, q]) => {
        const id = p.get('id');
        this.selectedCategoryId = id ? +id : null;

        this.searchTerm = q.get('search') ?? '';
        this.minPrice = q.has('minPrice') ? this.toNumberOrNull(q.get('minPrice')) : null;
        this.maxPrice = q.has('maxPrice') ? this.toNumberOrNull(q.get('maxPrice')) : null;
        this.minRating = q.has('minRating') ? this.toNumberOrNull(q.get('minRating')) : null;

        this.loadProducts(this.selectedCategoryId);
      },
      error: (err) => {
        console.error('Failed reading route/query params', err);
        alert('Route params error: ' + this.extractServerMessage(err));
      }
    });
  }

  private toNumberOrNull(val: string | null): number | null {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    return isNaN(n) ? null : n;
  }

  loadCategories(): void {
    this.loadingCategories = true;
    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = data || [];
        this.loadingCategories = false;
      },
      error: (err) => {
        console.error('Failed to load categories', err);
        this.loadingCategories = false;
        alert('Failed to load categories: ' + this.extractServerMessage(err));
      }
    });
  }

  loadProducts(categoryId: number | null): void {
    this.loadingProducts = true;

    console.log('Loading products for categoryId =', categoryId, 'minPrice=', this.minPrice, 'maxPrice=', this.maxPrice, 'minRating=', this.minRating, 'search=', this.searchTerm);

    const svc: any = this.productService as any;

    let obs$;
    if (typeof svc.getProductsFiltered === 'function') {
      obs$ = svc.getProductsFiltered(this.searchTerm, categoryId, this.minPrice, this.maxPrice, this.minRating);
    } else if (typeof svc.searchProducts === 'function') {
      try {
        obs$ = svc.searchProducts({
          search: this.searchTerm,
          categoryId,
          minPrice: this.minPrice,
          maxPrice: this.maxPrice,
          minRating: this.minRating
        });
      } catch {
        obs$ = svc.searchProducts(this.searchTerm, categoryId, this.minPrice, this.maxPrice, this.minRating);
      }
    } else if (typeof svc.getAllProducts === 'function') {
      obs$ = svc.getAllProducts();
    } else {
      this.loadingProducts = false;
      const msg = 'ProductService missing expected methods. Check import path and service file.';
      console.error(msg);
      alert(msg);
      return;
    }

    obs$.subscribe({
      next: (data: any[]) => {
        this.products = data || [];
        this.loadingProducts = false;
      },
      error: (err: any) => {
        this.loadingProducts = false;
        console.error('Failed to load products', err);
        alert('Failed to load products: ' + this.extractServerMessage(err));
        this.products = [];
      }
    });
  }

  onSelectCategory(categoryId: number | null): void {
    this.selectedCategoryId = categoryId;
    const q = this.buildQueryParams();
    if (categoryId) {
      this.router.navigate(['/products/category', categoryId], { queryParams: q });
    } else {
      this.router.navigate(['/products'], { queryParams: q });
    }
  }

  applyFilters(): void {
    const q = this.buildQueryParams();
    if (this.selectedCategoryId) {
      this.router.navigate(['/products/category', this.selectedCategoryId], { queryParams: q });
    } else {
      this.router.navigate(['/products'], { queryParams: q });
    }
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.minRating = null;
    if (this.selectedCategoryId) {
      this.router.navigate(['/products/category', this.selectedCategoryId], { queryParams: {} });
    } else {
      this.router.navigate(['/products'], { queryParams: {} });
    }
  }

  private buildQueryParams(): any {
    const q: any = {};
    if (this.searchTerm) q.search = this.searchTerm;
    if (this.minPrice != null) q.minPrice = this.minPrice;
    if (this.maxPrice != null) q.maxPrice = this.maxPrice;
    if (this.minRating != null) q.minRating = this.minRating;
    return q;
  }

  getCategoryName(c: any): string {
    return c?.categoryName ?? c?.name ?? 'Category';
  }

  get selectedCategoryName(): string {
    if (!this.selectedCategoryId) {
      return 'All Products';
    }
    const cat = this.categories.find(c => c.categoryId === this.selectedCategoryId);
    return cat ? cat.categoryName : 'Products';
  }

  private extractServerMessage(err: any): string {
    try {
      if (!err) return 'No error details';
      if (err?.status && err?.error) {
        if (typeof err.error === 'string') return err.error;
        if (err.error.message) return err.error.message;
        return JSON.stringify(err.error);
      }
      return err?.message ?? JSON.stringify(err);
    } catch (ex: unknown) {
      if (ex instanceof Error) return ex.message;
      try { return JSON.stringify(ex); } catch { return String(ex); }
    }
  }
}
