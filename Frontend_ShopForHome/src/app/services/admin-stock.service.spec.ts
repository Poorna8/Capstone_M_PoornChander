import { TestBed } from '@angular/core/testing';

import { AdminStockService } from './admin-stock.service';

describe('AdminStockService', () => {
  let service: AdminStockService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminStockService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
