namespace ShopForHome.API.DTOs
{
    public class CouponDto
    {
        public int CouponId { get; set; }
        public string CouponCode { get; set; }
        public decimal? DiscountPercentage { get; set; }
        public decimal? DiscountAmount { get; set; }
        public DateTime? ExpiryDate { get; set; }
        public bool IsActive { get; set; }
        public int UsageLimit { get; set; }
    }

    public class CreateCouponDto
    {
        public string CouponCode { get; set; }
        public decimal? DiscountPercentage { get; set; }
        public decimal? DiscountAmount { get; set; }
        public DateTime? ExpiryDate { get; set; }
        public int UsageLimit { get; set; } = 1;
    }

    public class AssignCouponDto
    {
        public int CouponId { get; set; }
        public List<int> UserIds { get; set; }
    }
    public class AssignedUserDto
    {
        public int UserId { get; set; }
        public string Username { get; set; } = null!;
        public string? Email { get; set; }
        public DateTime AssignedAt { get; set; }
    }
    public class ApplyCouponDto
{
    public string CouponCode { get; set; }
}
}
