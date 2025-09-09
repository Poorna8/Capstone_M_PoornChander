using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ShopForHome.API.Models
{
    public class UserCoupon
    {
        [Key]
        public int UserCouponId { get; set; }

        [Required]
        public int UserId { get; set; }

        [Required]
        public int CouponId { get; set; }

        public bool IsUsed { get; set; } = false;
        public DateTime AssignedDate { get; set; } = DateTime.UtcNow;
        public DateTime? UsedDate { get; set; }

        // Navigation properties
        public virtual Coupon Coupon { get; set; } = null!; // ensure non-null at runtime
        // If you have User model:
        public virtual User User { get; set; }
    }
}
