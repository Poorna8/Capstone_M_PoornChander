using System;
using System.ComponentModel.DataAnnotations;

namespace ShopForHome.API.Models
{
    public class Cart
    {
        public int CartId { get; set; }
        
        [Required]
        public int UserId { get; set; }
        
        [Required]
        public int ProductId { get; set; }
        
        [Required]
        public int Quantity { get; set; } = 1;
        
        public DateTime AddedDate { get; set; } = DateTime.Now;
        
        // Navigation Properties
        public virtual User? User { get; set; }
        public virtual Product? Product { get; set; }
    }
}
