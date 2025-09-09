using Microsoft.EntityFrameworkCore;
using ShopForHome.API.Data;
using ShopForHome.API.DTOs;
using ShopForHome.API.Models;

public class WishlistService : IWishlistService
{
    private readonly ApplicationDbContext _context;

    public WishlistService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<WishlistDto>> GetWishlistItemsAsync(int userId)
    {
        return await _context.Wishlists
            .Include(w => w.Product)
            .Where(w => w.UserId == userId)
            .Select(w => new WishlistDto
            {
                WishlistId = w.WishlistId,
                UserId = w.UserId,
                ProductId = w.ProductId,
                ProductName = w.Product.ProductName,
                Price = w.Product.Price,
                ImageUrl = w.Product.ImageUrl,
                AddedDate = w.AddedDate
            })
            .ToListAsync();
    }

    public async Task<WishlistDto?> AddToWishlistAsync(int userId, AddToWishlistDto dto)
    {
        // avoid duplicates
        var exists = await _context.Wishlists.AnyAsync(w => w.UserId == userId && w.ProductId == dto.ProductId);
        if (exists) return null;

        var entity = new Wishlist
        {
            UserId = userId,
            ProductId = dto.ProductId,
            AddedDate = DateTime.UtcNow
        };

        _context.Wishlists.Add(entity);
        await _context.SaveChangesAsync();

        return new WishlistDto
        {
            WishlistId = entity.WishlistId,
            UserId = entity.UserId,
            ProductId = entity.ProductId,
            ProductName = (await _context.Products.FindAsync(dto.ProductId))?.ProductName,
            Price = (await _context.Products.FindAsync(dto.ProductId))?.Price ?? 0,
            ImageUrl = (await _context.Products.FindAsync(dto.ProductId))?.ImageUrl,
            AddedDate = entity.AddedDate
        };
    }

    public async Task<bool> RemoveFromWishlistAsync(int userId, int wishlistId)
    {
        var entity = await _context.Wishlists.FirstOrDefaultAsync(w => w.WishlistId == wishlistId && w.UserId == userId);
        if (entity == null) return false;
        _context.Wishlists.Remove(entity);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> IsProductInWishlistAsync(int userId, int productId)
    {
        return await _context.Wishlists.AnyAsync(w => w.UserId == userId && w.ProductId == productId);
    }
}
