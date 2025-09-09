import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Subject, combineLatest, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, startWith, catchError } from 'rxjs/operators';
import { ProductService, ProductDto } from '../../services/product';
import { CategoryService } from '../../services/category';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { ProductCard } from '../../components/product-card/product-card';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    ProductCard
  ],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class HomeComponent implements OnInit {
  products: ProductDto[] = [];
  categories: any[] = [];
  
  private searchTerms = new Subject<string>();
  private selectedCategory = new Subject<number | null>();
  
  searchTerm: string = '';
  selectedCategoryId: number | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe(data => {
      this.categories = data || [];
    });

    // combine search + category streams and call filtered API
    combineLatest([
      this.searchTerms.pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged()
      ),
      this.selectedCategory.pipe(
        startWith(null)
      )
    ]).pipe(
      // switchMap to latest filter values; handle HTTP errors gracefully
      switchMap(([term, categoryId]) => {
        // pass the categoryId as number or undefined
        return this.productService.getProductsFiltered(term, categoryId ?? undefined)
          .pipe(catchError(err => {
            console.error('Failed to load filtered products', err);
            return of([] as ProductDto[]);
          }));
      })
    ).subscribe((data: ProductDto[]) => {
      this.products = data || [];
    });

    // trigger initial load
    this.searchTerms.next('');
  }

  onSearchChange(term: string): void {
    this.searchTerm = term;
    this.searchTerms.next(term);
  }

  onCategoryChange(categoryId: number | null): void {
    this.selectedCategoryId = categoryId;
    this.selectedCategory.next(categoryId);
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategoryId = null;
    this.searchTerms.next('');
    this.selectedCategory.next(null);
  }

  getSelectedCategoryName(): string | undefined {
    if (!this.selectedCategoryId) {
      return undefined;
    }
    const category = this.categories.find(c => c.categoryId === this.selectedCategoryId);
    return category ? category.categoryName : undefined;
  }

  onAddToCart(productId: number): void {
    if (!this.authService.isLoggedIn()) {
      alert('Please login to add items to your cart.');
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.addToCart(productId, 1).subscribe({
      next: (response) => {
        alert('Product added to cart successfully!');
      },
      error: (error) => {
        console.error('Error adding to cart:', error);
        alert('Unable to add item to cart.');
      }
    });
  }
}
