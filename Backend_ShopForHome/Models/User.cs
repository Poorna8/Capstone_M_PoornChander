using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace ShopForHome.API.Models
{
    public class User
    {
        [Key]
        public int UserId { get; set; }

        [Required]
        public string Username { get; set; }

        [Required]
        public string Email { get; set; }

        [Required]
        public string PasswordHash { get; set; }

        public string FirstName { get; set; }

        public string LastName { get; set; }

        public string Role { get; set; }

        public DateTime CreatedDate { get; set; }

        public bool IsActive { get; set; }

        // Navigation properties
        public virtual ICollection<Cart> CartItems { get; set; }
        // public virtual ICollection<Wishlist> Wishlist { get; set; }
        public virtual ICollection<Order> Orders { get; set; }
        public virtual ICollection<UserCoupon> UserCoupons { get; set; }
    }
}
