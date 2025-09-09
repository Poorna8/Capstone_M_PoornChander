// src/app/services/wishlist.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

export interface WishlistItem {
  wishlistId: number;
  userId: number;
  productId: number;
  productName?: string;
  price?: number;
  imageUrl?: string;
  addedDate?: string;
}

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private apiUrl = 'http://localhost:5292/api/Wishlist';

  // BehaviourSubject to hold current count (starts with 0)
  private _count$ = new BehaviorSubject<number>(0);
  public readonly count$ = this._count$.asObservable();

  // Optionally cache the full wishlist
  private _items: WishlistItem[] = [];

  constructor(private http: HttpClient) {}

  // Fetch full wishlist (and update count)
  getWishlist(): Observable<WishlistItem[]> {
    return this.http.get<WishlistItem[]>(this.apiUrl).pipe(
      tap(items => {
        this._items = items || [];
        this._count$.next(this._items.length);
      }),
      catchError(err => {
        // on error, keep previous count (or zero)
        console.error('Failed to load wishlist', err);
        return of([]);
      })
    );
  }

  // Add an item and refresh count
  addToWishlist(productId: number): Observable<any> {
    return this.http.post(this.apiUrl, { productId }).pipe(
      tap(() => this.refreshCount()),
      catchError(err => {
        console.error('Failed to add to wishlist', err);
        throw err;
      })
    );
  }

  // Remove by wishlistId and refresh
  removeFromWishlist(wishlistId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${wishlistId}`).pipe(
      tap(() => this.refreshCount()),
      catchError(err => {
        console.error('Failed to remove from wishlist', err);
        throw err;
      })
    );
  }

  // Optional helper: remove by productId (backend route recommended)
  removeByProduct(productId: number): Observable<any> {
    // If you implemented DELETE /api/Wishlist/by-product/{productId}
    return this.http.delete(`${this.apiUrl}/by-product/${productId}`).pipe(
      tap(() => this.refreshCount()),
      catchError(err => {
        console.error('Failed to remove by product', err);
        throw err;
      })
    );
  }

  // Check presence (used by ProductCard)
  isInWishlist(productId: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/contains/${productId}`).pipe(
      catchError(err => {
        console.error('isInWishlist failed', err);
        return of(false);
      })
    );
  }

  // Force refresh count from server (used e.g. after login)
  refreshCount(): void {
    // call GET /api/Wishlist and update subject
    this.http.get<WishlistItem[]>(this.apiUrl).pipe(
      catchError(err => {
        console.error('refreshCount failed', err);
        return of([]);
      })
    ).subscribe(items => {
      this._items = items || [];
      this._count$.next(this._items.length);
    });
  }

  // Optional: get cached ids for client-side optimization
  getCachedProductIds(): number[] {
    return this._items.map(i => i.productId);
  }
}
