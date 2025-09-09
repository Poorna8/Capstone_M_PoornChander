using System;

namespace ShopForHome.API.DTOs
{
    public class CreateOrderDto
    {
        public int? CouponId { get; set; }
        // Add shipping/payment fields later if needed
    }
}
