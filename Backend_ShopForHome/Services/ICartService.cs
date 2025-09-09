using ShopForHome.API.DTOs;

namespace ShopForHome.API.Services
{
    public interface ICartService
    {
        Task<IEnumerable<CartDto>> GetCartItemsAsync(int userId);
        Task<CartDto> AddToCartAsync(int userId, AddToCartDto addToCartDto);
        Task<CartDto> UpdateCartItemAsync(int userId, int cartId, UpdateCartDto updateCartDto);
        Task<bool> RemoveFromCartAsync(int userId, int cartId);
        Task<bool> ClearCartAsync(int userId);
    }
}
