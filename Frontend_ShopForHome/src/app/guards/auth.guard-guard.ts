// src/app/guards/admin-auth.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth';

@Injectable({ providedIn: 'root' })
export class AdminAuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    const token = this.auth.getToken();
    const user = this.auth.getCurrentUser();

    if (!token || !user) {
      // not logged in -> send to admin login page, preserve return url if you want
      return this.router.parseUrl('/admin/login');
    }

    const role = (user.role || '').toString().toLowerCase();
    if (role !== 'admin') {
      // logged in but not admin -> go to home (or show forbidden)
      return this.router.parseUrl('/');
    }

    // ok
    return true;
  }
}
