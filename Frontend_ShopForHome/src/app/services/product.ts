import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProductDto {
  productId: number;
  productName: string;
  description?: string;
  price: number;
  stock: number;
  categoryId?: number;
  categoryName?: string;
  imageUrl?: string;
  rating?: number;
  isActive?: boolean;
  createdDate?: string;
}

export interface CreateProductDto {
  productName: string;
  description?: string;
  price: number;
  stock: number;
  categoryId?: number;
  imageUrl?: string | null;
}

export interface UpdateProductDto {
  productName: string;
  description?: string;
  price: number;
  stock: number;
  categoryId?: number;
  imageUrl?: string | null;
  rating?: number;
  isActive?: boolean;
}

export interface BulkUploadResult {
  created: number;
  totalRows?: number;
  errors?: string[];
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private adminBase = 'http://localhost:5292/api/admin/products';
  private publicBase = 'http://localhost:5292/api/products';

  constructor(private http: HttpClient) {}

  // Admin endpoints
  getAllAdmin(): Observable<ProductDto[]> { return this.http.get<ProductDto[]>(this.adminBase); }
  getAdmin(id: number) { return this.http.get<ProductDto>(`${this.adminBase}/${id}`); }
  create(dto: CreateProductDto) { return this.http.post<ProductDto>(this.adminBase, dto); }
  update(id: number, dto: UpdateProductDto) { return this.http.put<ProductDto>(`${this.adminBase}/${id}`, dto); }
  delete(id: number) { return this.http.delete<void>(`${this.adminBase}/${id}`); }
  bulkCreate(dtos: CreateProductDto[]) { return this.http.post(`${this.adminBase}/bulk`, dtos); }
  //getLowStock(threshold = 10) { return this.http.get<ProductDto[]>(`${this.adminBase}/low-stock?threshold=${threshold}`); }
  uploadImage(productId: number, file: File) {
    const fd = new FormData(); fd.append('file', file);
    return this.http.post<{ imageUrl: string }>(`${this.adminBase}/${productId}/image`, fd);
  }

  // NEW: Upload CSV file for bulk import
  bulkUploadCsv(file: File) {
    const fd = new FormData();
    // backend expects key 'csvFile'
    fd.append('csvFile', file, file.name);
    return this.http.post<BulkUploadResult>(`${this.adminBase}/bulk-upload`, fd);
  }

  // OPTIONAL: helper to download a CSV template client-side
  downloadTemplate(): Blob {
    const headers = ['ProductName','Description','Price','Stock','CategoryId','CategoryName','ImageUrl'];
    const sampleRow = ['Example Product','Short description','99.95','10','1','Apparel','https://example.com/img.jpg'];
    const csv = [headers.join(','), sampleRow.join(',')].join('\n');
    return new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  }

  // Public endpoints
  getAllPublic() { return this.http.get<ProductDto[]>(this.publicBase); }
  getPublic(id: number) { return this.http.get<ProductDto>(`${this.publicBase}/${id}`); }
  getProductsFiltered(search?: string, categoryId?: number, minPrice?: number, maxPrice?: number, minRating?: number) {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (categoryId !== undefined && categoryId !== null) params = params.set('categoryId', categoryId.toString());
    if (minPrice !== undefined && minPrice !== null) params = params.set('minPrice', minPrice.toString());
    if (maxPrice !== undefined && maxPrice !== null) params = params.set('maxPrice', maxPrice.toString());
    if (minRating !== undefined && minRating !== null) params = params.set('minRating', minRating.toString());
    return this.http.get<ProductDto[]>(this.publicBase, { params });
  }
}
