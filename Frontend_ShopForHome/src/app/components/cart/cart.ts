import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTooltipModule,
    RouterLink
  ],
  templateUrl: './cart.html',
  styleUrls: ['./cart.scss']
})
export class CartComponent implements OnInit {

  cartItems: any[] = [];
  displayedColumns: string[] = ['product', 'price', 'quantity', 'total', 'actions'];
  loading = false;
  creatingOrder = false;

  constructor(private cartService: CartService, private router: Router) { }

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.loading = true;
    this.cartService.getCartItems().subscribe({
      next: (data) => {
        this.cartItems = data ?? [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading cart:', err);
        this.loading = false;
        this.cartItems = [];
      }
    });
  }

  increaseQuantity(cartId: number, currentQuantity: number): void {
    this.updateQuantity(cartId, currentQuantity + 1);
  }

  decreaseQuantity(cartId: number, currentQuantity: number): void {
    if (currentQuantity > 1) {
      this.updateQuantity(cartId, currentQuantity - 1);
    }
  }

  updateQuantity(cartId: number, quantity: number): void {
    if (quantity < 1) { this.removeItem(cartId); return; }

    this.cartService.updateCartItem(cartId, quantity).subscribe({
      next: () => this.loadCart(),
      error: (err) => {
        console.error('Error updating quantity:', err);
        alert('Failed to update quantity. Please try again.');
      }
    });
  }

  removeItem(cartId: number): void {
    if (!confirm('Are you sure you want to remove this item from your cart?')) return;

    this.cartService.removeFromCart(cartId).subscribe({
      next: () => { this.loadCart(); alert('Item removed from cart successfully.'); },
      error: (err) => { console.error('Error removing item:', err); alert('Failed to remove item.'); }
    });
  }

  clearCart(): void {
    if (!confirm('Are you sure you want to clear your entire cart?')) return;

    this.cartService.clearCart().subscribe({
      next: () => { this.loadCart(); alert('Cart cleared successfully.'); },
      error: (err) => { console.error('Error clearing cart:', err); alert('Failed to clear cart.'); }
    });
  }

  getTotalPrice(): number {
    return this.cartItems.reduce((total, item) => total + ((item?.price ?? 0) * (item?.quantity ?? 0)), 0);
  }

  getTotalItems(): number {
    return this.cartItems.reduce((total, item) => total + (item?.quantity ?? 0), 0);
  }

  proceedToCheckout(): void {
    if (this.cartItems.length === 0) { alert('Your cart is empty.'); return; }
    if (!confirm('Proceed to place order?')) return;

    this.creatingOrder = true;
    this.cartService.checkout({}).subscribe({
      next: (order) => {
        this.creatingOrder = false;
        const orderId = order?.orderId ?? null;
        if (orderId) {
          this.router.navigate(['/order-confirmation', orderId]);
        } else {
          this.loadCart();
          alert('Order placed but order id not returned. Check orders page.');
        }
      },
      error: (err) => {
        console.error('Error placing order:', err);
        this.creatingOrder = false;
        alert(err?.error?.message ?? 'Failed to place order. Please try again.');
      }
    });
  }
}
