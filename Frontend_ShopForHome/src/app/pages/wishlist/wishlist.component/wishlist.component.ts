// src/app/pages/wishlist/wishlist.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { WishlistService } from '../../../services/wishlist.service';
import { CartService } from '../../../services/cart';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="wishlist-page">
      <h2>Wishlist</h2>

      <div *ngIf="loading">Loading...</div>

      <div *ngIf="!loading && wishlist?.length === 0" class="empty">
        Your wishlist is empty.
      </div>

      <div class="cards" *ngIf="!loading">
        <mat-card *ngFor="let item of wishlist" class="wishlist-card">
          <mat-card-content>
            <div class="item-row">
              <div class="meta">
                <div class="name">{{ item.productName }}</div>
                <div class="price" *ngIf="item.price">{{ item.price | currency }}</div>
                <div class="category" *ngIf="item.categoryName">{{ item.categoryName }}</div>
              </div>
              <div class="actions-col">
                <button mat-stroked-button (click)="moveToCart(item.productId, item.id || item.productId)">
                  <mat-icon>shopping_cart</mat-icon> Move to cart
                </button>
                <button mat-stroked-button color="warn" (click)="remove(item.id || item.productId)">
                  <mat-icon>delete</mat-icon> Remove
                </button>
              </div>
            </div>
          </mat-card-content>

          <mat-card-actions>
            <!-- optionally show small actions -->
            <span class="sm-muted">Added: {{ item.createdDate ? (item.createdDate | date:'shortDate') : '-' }}</span>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .wishlist-page { padding: 12px; }
    .cards { display:flex; flex-direction:column; gap:12px; margin-top:12px; }
    .wishlist-card { padding: 8px; }
    .item-row { display:flex; justify-content:space-between; align-items:center; gap:12px; }
    .meta .name { font-weight:600; font-size:15px; }
    .actions-col { display:flex; gap:8px; align-items:center; }
    .empty { color:#666; padding:18px; }
    .sm-muted { color:#777; font-size:12px; }
  `]
})
export class WishlistComponent implements OnInit {
  wishlist: any[] = [];
  loading = false;

  constructor(private wishlistService: WishlistService, private cartService: CartService) {}

  ngOnInit(): void {
    this.loadWishlist();
  }

  loadWishlist(): void {
    this.loading = true;
    this.wishlistService.getWishlist().subscribe({
      next: (items) => { this.wishlist = items || []; this.loading = false; },
      error: (err) => { console.error('Failed to load wishlist', err); this.loading = false; alert('Failed to load wishlist'); }
    });
  }

  remove(itemId: number): void {
    if (!confirm('Remove this item from wishlist?')) return;
    this.wishlistService.removeFromWishlist(itemId).subscribe({
      next: () => this.loadWishlist(),
      error: (err) => { console.error('Remove failed', err); alert('Failed to remove item'); }
    });
  }

  moveToCart(productId: number, wishlistId: number): void {
    this.cartService.addToCart(productId, 1).subscribe({
      next: () => {
        // remove from wishlist once added
        this.remove(wishlistId);
        alert('Moved to cart!');
      },
      error: (err) => { console.error('Move to cart failed', err); alert('Failed to move item to cart'); }
    });
  }
}
