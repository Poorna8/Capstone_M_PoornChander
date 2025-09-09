import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderConfirmationComponentTs } from './order-confirmation.component.ts';

describe('OrderConfirmationComponentTs', () => {
  let component: OrderConfirmationComponentTs;
  let fixture: ComponentFixture<OrderConfirmationComponentTs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderConfirmationComponentTs]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrderConfirmationComponentTs);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
