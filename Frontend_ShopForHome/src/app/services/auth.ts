import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UserDto {
  userId: number;
  username: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
  createdDate?: string;
  isActive?: boolean;
}

export interface LoginResponseDto {
  token: string;
  user: UserDto;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5292/api/Auth';

  constructor(private http: HttpClient) {}

  login(credentials: any): Observable<LoginResponseDto> {
    return this.http.post<LoginResponseDto>(`${this.apiUrl}/login`, credentials);
  }

  register(user: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, user);
  }

  saveToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  saveUser(user: UserDto): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  getCurrentUser(): UserDto | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) as UserDto : null;
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /** NEW: Check if current user is admin */
  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return !!user && user.role.toLowerCase() === 'admin';
  }
}
