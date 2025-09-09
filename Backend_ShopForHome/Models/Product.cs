using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ShopForHome.API.Models
{
    public class Product
    {
        public int ProductId { get; set; }
        
        [Required]
        [StringLength(200)]
        public string ProductName { get; set; }
        
        [StringLength(1000)]
        public string Description { get; set; }
        
        [Required]
        [Column(TypeName = "decimal(10,2)")]
        public decimal Price { get; set; }
        
        [Required]
        public int Stock { get; set; }
        
        [Required]
        public int CategoryId { get; set; }
        
        [StringLength(500)]
        public string ImageUrl { get; set; }
        
        [Column(TypeName = "decimal(2,1)")]
        public decimal Rating { get; set; } = 0;
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedDate { get; set; } = DateTime.Now;
        
        // Navigation Properties
        public virtual Category Category { get; set; }
        public virtual ICollection<Cart> CartItems { get; set; } = new List<Cart>();
        // public virtual ICollection<Wishlist> WishlistItems { get; set; } = new List<Wishlist>();
        public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    }
}
