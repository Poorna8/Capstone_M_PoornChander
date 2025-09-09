using ShopForHome.API.DTOs;

public interface IWishlistService
{
    Task<IEnumerable<WishlistDto>> GetWishlistItemsAsync(int userId);
    Task<WishlistDto?> AddToWishlistAsync(int userId, AddToWishlistDto dto);
    Task<bool> RemoveFromWishlistAsync(int userId, int wishlistId);
    Task<bool> IsProductInWishlistAsync(int userId, int productId);
}
