using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ShopForHome.API.Models
{
    public class Coupon
    {
        public int CouponId { get; set; }
        
        [Required]
        [StringLength(50)]
        public string CouponCode { get; set; }
        
        [Column(TypeName = "decimal(5,2)")]
        public decimal? DiscountPercentage { get; set; }
        
        [Column(TypeName = "decimal(10,2)")]
        public decimal? DiscountAmount { get; set; }
        
        public DateTime? ExpiryDate { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        public int UsageLimit { get; set; } = 1;
        
        // Navigation Properties
        public virtual ICollection<Order> Orders { get; set; } = new List<Order>();
        public virtual ICollection<UserCoupon> UserCoupons { get; set; } = new List<UserCoupon>();
    }
}
