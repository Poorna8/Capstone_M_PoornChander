import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService } from '../../services/auth';
import { WishlistService } from '../../services/wishlist.service';
import { Observable, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, MatToolbarModule, MatButtonModule, MatIconModule, MatBadgeModule],
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class HeaderComponent implements OnInit, OnDestroy {

  userName: string | null = null;
  wishlistCount$: Observable<number>;
  private authSub?: Subscription;
  private routerSub?: Subscription;
  showHeader: boolean = true; // control visibility based on route

  constructor(
    public authService: AuthService,
    private wishlistService: WishlistService,
    private router: Router
  ) {
    this.wishlistCount$ = this.wishlistService.count$;
  }

  ngOnInit(): void {
    this.updateUserName();

    if (this.authService.isLoggedIn()) {
      this.wishlistService.refreshCount();
    }

    // subscribe auth changes if service exposes it
    const authStatus$ = (this.authService as any).authStatus$ as Observable<boolean> | undefined;
    if (authStatus$) {
      this.authSub = authStatus$.subscribe((loggedIn: boolean) => {
        if (loggedIn) {
          this.updateUserName();
          this.wishlistService.refreshCount();
        } else {
          this.userName = null;
          this.wishlistService.refreshCount();
        }
      });
    }

    // Subscribe to router events to show/hide header on admin routes
    this.routerSub = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event) => {
        const currentUrl = (event as NavigationEnd).urlAfterRedirects || (event as any).url || '';
        // hide header for admin routes (startsWith /admin)
        this.showHeader = !currentUrl.startsWith('/admin');
      });

    // initial check (in case component initialized after route already set)
    const urlNow = this.router.url || '/';
    this.showHeader = !urlNow.startsWith('/admin');
  }

  ngOnDestroy(): void {
    this.authSub?.unsubscribe();
    this.routerSub?.unsubscribe();
  }

  updateUserName(): void {
    const user = this.authService.getCurrentUser?.() ?? null;

    if (user) {
      const fullName = (user.firstName && user.firstName.trim().length > 0)
        ? `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}`
        : null;

      this.userName = fullName ?? (user.username ?? null);
    } else {
      this.userName = null;
    }
  }

  logout(): void {
    this.authService.logout();
    this.userName = null;
    this.wishlistService.refreshCount();
    alert('You have been logged out successfully.');
    this.router.navigate(['/']);
  }
}
