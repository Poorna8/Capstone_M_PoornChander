namespace ShopForHome.API.DTOs
{
    public class WishlistDto
    {
        public int WishlistId { get; set; }
        public int UserId { get; set; }
        public int ProductId { get; set; }

        // Optional product info (for listing)
        public string ProductName { get; set; }
        public decimal Price { get; set; }
        public string ImageUrl { get; set; }
        public DateTime AddedDate { get; set; }
    }

    public class AddToWishlistDto
    {
        public int ProductId { get; set; }
    }
}
