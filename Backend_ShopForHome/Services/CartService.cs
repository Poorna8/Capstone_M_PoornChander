using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using ShopForHome.API.Data;
using ShopForHome.API.DTOs;
using ShopForHome.API.Models;

namespace ShopForHome.API.Services
{
    public class CartService : ICartService
    {
        private readonly ApplicationDbContext _context;

        public CartService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<CartDto>> GetCartItemsAsync(int userId)
        {
            return await _context.Carts                         // <-- changed
                .Include(c => c.Product)
                .Where(c => c.UserId == userId)
                .Select(c => new CartDto
                {
                    CartId = c.CartId,
                    UserId = c.UserId,
                    ProductId = c.ProductId,
                    ProductName = c.Product.ProductName,
                    Price = c.Product.Price,
                    ImageUrl = c.Product.ImageUrl,
                    Quantity = c.Quantity,
                    TotalPrice = c.Product.Price * c.Quantity,
                    AddedDate = c.AddedDate
                })
                .ToListAsync();
        }

        public async Task<CartDto> AddToCartAsync(int userId, AddToCartDto addToCartDto)
        {
            var existingCartItem = await _context.Carts         // <-- changed
                .FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == addToCartDto.ProductId);

            if (existingCartItem != null)
            {
                existingCartItem.Quantity += addToCartDto.Quantity;
                await _context.SaveChangesAsync();
                return await GetCartItemByIdAsync(existingCartItem.CartId);
            }

            var cartItem = new Cart
            {
                UserId = userId,
                ProductId = addToCartDto.ProductId,
                Quantity = addToCartDto.Quantity,
                AddedDate = DateTime.Now
            };

            _context.Carts.Add(cartItem);                      // <-- changed
            await _context.SaveChangesAsync();

            return await GetCartItemByIdAsync(cartItem.CartId);
        }

        public async Task<CartDto> UpdateCartItemAsync(int userId, int cartId, UpdateCartDto updateCartDto)
        {
            var cartItem = await _context.Carts                // <-- changed
                .FirstOrDefaultAsync(c => c.CartId == cartId && c.UserId == userId);

            if (cartItem == null)
                return null;

            cartItem.Quantity = updateCartDto.Quantity;
            await _context.SaveChangesAsync();

            return await GetCartItemByIdAsync(cartId);
        }

        public async Task<bool> RemoveFromCartAsync(int userId, int cartId)
        {
            var cartItem = await _context.Carts                // <-- changed
                .FirstOrDefaultAsync(c => c.CartId == cartId && c.UserId == userId);

            if (cartItem == null)
                return false;

            _context.Carts.Remove(cartItem);                   // <-- changed
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ClearCartAsync(int userId)
        {
            var cartItems = await _context.Carts               // <-- changed
                .Where(c => c.UserId == userId)
                .ToListAsync();

            _context.Carts.RemoveRange(cartItems);             // <-- changed
            await _context.SaveChangesAsync();
            return true;
        }

        private async Task<CartDto> GetCartItemByIdAsync(int cartId)
        {
            return await _context.Carts                        // <-- changed
                .Include(c => c.Product)
                .Where(c => c.CartId == cartId)
                .Select(c => new CartDto
                {
                    CartId = c.CartId,
                    UserId = c.UserId,
                    ProductId = c.ProductId,
                    ProductName = c.Product.ProductName,
                    Price = c.Product.Price,
                    ImageUrl = c.Product.ImageUrl,
                    Quantity = c.Quantity,
                    TotalPrice = c.Product.Price * c.Quantity,
                    AddedDate = c.AddedDate
                })
                .FirstOrDefaultAsync();
        }
    }
}
