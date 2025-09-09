// users.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SimpleUserDto {
  userId: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  private base = 'http://localhost:5292/api/admin/users'; // or a public users endpoint

  constructor(private http: HttpClient) {}

  // returns a simple list (ensure backend supports or filter on frontend)
  getAllSimple(): Observable<SimpleUserDto[]> {
    return this.http.get<SimpleUserDto[]>(this.base);
  }
}
