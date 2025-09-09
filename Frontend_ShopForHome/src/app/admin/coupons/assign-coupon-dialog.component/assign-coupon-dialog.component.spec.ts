import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignCouponDialogComponent } from './assign-coupon-dialog.component';

describe('AssignCouponDialogComponent', () => {
  let component: AssignCouponDialogComponent;
  let fixture: ComponentFixture<AssignCouponDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignCouponDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignCouponDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
