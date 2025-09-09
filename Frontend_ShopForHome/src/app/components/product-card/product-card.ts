import { Component, Input, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { WishlistService } from '../../services/wishlist.service';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './product-card.html',
  styleUrls: ['./product-card.scss']
})
export class ProductCard implements OnInit {

  @Input() product: any;
  @Input() inWishlistIds?: number[];

  @Output() addToCart = new EventEmitter<number>();

  inWishlist = false;
  wishlistLoading = false;

  constructor(
    private wishlistService: WishlistService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    if (Array.isArray(this.inWishlistIds)) {
      this.inWishlist = this.inWishlistIds.includes(this.product.productId);
      return;
    }

    if (this.authService.isLoggedIn()) {
      this.wishlistLoading = true;
      this.wishlistService.isInWishlist(this.product.productId).subscribe({
        next: (res) => {
          this.inWishlist = !!res;
          this.wishlistLoading = false;
        },
        error: (err) => {
          console.error('Failed to check wishlist status', err);
          this.wishlistLoading = false;
        }
      });
    }
  }

  //  Fallback handler for missing/broken images
  onImgError(event: Event) {
    (event.target as HTMLImageElement).src = 'assets/images/no-image.png';
  }

  onAddToCart(): void {
    this.addToCart.emit(this.product.productId);
  }

  toggleWishlist(): void {
    if (!this.authService.isLoggedIn()) {
      alert('Please login to use the wishlist.');
      return;
    }

    if (this.wishlistLoading) return;
    this.wishlistLoading = true;

    if (!this.inWishlist) {
      this.wishlistService.addToWishlist(this.product.productId).subscribe({
        next: () => {
          this.inWishlist = true;
          this.wishlistLoading = false;
          if ((this.wishlistService as any).refreshCount) {
            try { this.wishlistService.refreshCount(); } catch {}
          }
        },
        error: (err) => {
          console.error('Failed to add to wishlist', err);
          alert(err?.error?.message || 'Failed to add to wishlist');
          this.wishlistLoading = false;
        }
      });
    } else {
      const tryRemoveByProduct = (done: () => void, fail: () => void) => {
        if ((this.wishlistService as any).removeByProduct) {
          (this.wishlistService as any).removeByProduct(this.product.productId).subscribe({
            next: () => done(),
            error: (err: any) => {
              console.warn('removeByProduct failed, will fallback:', err);
              fail();
            }
          });
        } else {
          fail();
        }
      };

      const fallbackRemove = () => {
        this.wishlistService.getWishlist().subscribe({
          next: (items: any[]) => {
            const item = items.find(i => i.productId === this.product.productId);
            if (!item) {
              this.inWishlist = false;
              this.wishlistLoading = false;
              if ((this.wishlistService as any).refreshCount) {
                try { this.wishlistService.refreshCount(); } catch {}
              }
              return;
            }

            this.wishlistService.removeFromWishlist(item.wishlistId).subscribe({
              next: () => {
                this.inWishlist = false;
                this.wishlistLoading = false;
                if ((this.wishlistService as any).refreshCount) {
                  try { this.wishlistService.refreshCount(); } catch {}
                }
              },
              error: (err) => {
                console.error('Failed to remove from wishlist', err);
                alert('Failed to remove from wishlist');
                this.wishlistLoading = false;
              }
            });
          },
          error: (err) => {
            console.error('Failed to fetch wishlist for removal', err);
            alert('Failed to remove from wishlist');
            this.wishlistLoading = false;
          }
        });
      };

      tryRemoveByProduct(
        () => {
          this.inWishlist = false;
          this.wishlistLoading = false;
          if ((this.wishlistService as any).refreshCount) {
            try { this.wishlistService.refreshCount(); } catch {}
          }
        },
        () => fallbackRemove()
      );
    }
  }
}
