// src/app/services/admin-user.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UserAdminDto {
  userId: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  isActive?: boolean;
  password?: string;
}

@Injectable({ providedIn: 'root' })
export class AdminUserService {
  private base = 'http://localhost:5292/api/admin/users';

  constructor(private http: HttpClient) {}
  

  getAll(): Observable<UserAdminDto[]> {
    return this.http.get<UserAdminDto[]>(this.base);
  }

  get(id: number): Observable<UserAdminDto> {
    return this.http.get<UserAdminDto>(`${this.base}/${id}`);
  }

  create(dto: Partial<UserAdminDto>): Observable<UserAdminDto> {
    return this.http.post<UserAdminDto>(this.base, dto);
  }

  update(id: number, dto: Partial<UserAdminDto>): Observable<UserAdminDto> {
    return this.http.put<UserAdminDto>(`${this.base}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
