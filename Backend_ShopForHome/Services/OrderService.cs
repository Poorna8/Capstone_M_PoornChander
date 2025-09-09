using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using ShopForHome.API.Data;
using ShopForHome.API.DTOs;
using ShopForHome.API.Models;

namespace ShopForHome.API.Services
{
    public class OrderService : IOrderService
    {
        private readonly ApplicationDbContext _context;
        private readonly IStockService _stockService;

        public OrderService(ApplicationDbContext context, IStockService stockService)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
            _stockService = stockService ?? throw new ArgumentNullException(nameof(stockService));
        }

        /// <summary>
        /// Create an order for the given user from their cart, apply optional coupon, deduct stock and clear cart.
        /// </summary>
        public async Task<OrderResponseDto> CreateOrderAsync(int userId, CreateOrderDto dto)
        {
            var cartItems = await _context.Carts
                .Include(c => c.Product)
                .Where(c => c.UserId == userId)
                .ToListAsync();

            if (cartItems == null || !cartItems.Any())
                throw new InvalidOperationException("Cart is empty.");

            using var tx = await _context.Database.BeginTransactionAsync();

            try
            {
                // Calculate base total
                decimal total = cartItems.Sum(c => c.Quantity * c.Product.Price);

                // Coupon handling variables
                UserCoupon userCoupon = null;
                Coupon coupon = null;
                decimal discountAmount = 0m;

                // If a coupon id was provided, validate it belongs to user and is usable
                if (dto?.CouponId != null)
                {
                    userCoupon = await _context.UserCoupons
                        .Include(uc => uc.Coupon)
                        .FirstOrDefaultAsync(uc => uc.UserId == userId && uc.CouponId == dto.CouponId && !uc.IsUsed);

                    if (userCoupon == null || userCoupon.Coupon == null)
                        throw new InvalidOperationException("Invalid or unavailable coupon.");

                    coupon = userCoupon.Coupon;

                    // Validate coupon active / expiry / usage limit
                    if (!coupon.IsActive)
                        throw new InvalidOperationException("Coupon is not active.");

                    if (coupon.ExpiryDate != null && coupon.ExpiryDate <= DateTime.UtcNow)
                        throw new InvalidOperationException("Coupon has expired.");

                    if (coupon.UsageLimit <= 0)
                        throw new InvalidOperationException("Coupon usage limit exceeded.");

                    // Compute discount based on percentage or fixed amount
                    if (coupon.DiscountPercentage.HasValue && coupon.DiscountPercentage.Value > 0)
                    {
                        discountAmount = (coupon.DiscountPercentage.Value / 100m) * total;
                    }
                    else if (coupon.DiscountAmount.HasValue && coupon.DiscountAmount.Value > 0)
                    {
                        discountAmount = coupon.DiscountAmount.Value;
                    }

                    // Cap discount so total never negative
                    if (discountAmount > total) discountAmount = total;

                    total -= discountAmount;
                    if (total < 0) total = 0;
                }

                // Create order entity
                var order = new Order
                {
                    UserId = userId,
                    OrderDate = DateTime.UtcNow,
                    TotalAmount = total,
                    Status = "Pending",
                    CouponId = dto?.CouponId
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync(); // order.OrderId populated

                // Create order items and adjust stock
                foreach (var c in cartItems)
                {
                    if (c.Product == null)
                        throw new InvalidOperationException($"Product not found for cart item {c.CartId}.");

                    // Validate stock before adjusting
                    if (c.Product.Stock < c.Quantity)
                        throw new InvalidOperationException($"Not enough stock for product '{c.Product.ProductName}'.");

                    var orderItem = new OrderItem
                    {
                        OrderId = order.OrderId,
                        ProductId = c.ProductId,
                        Quantity = c.Quantity,
                        Price = c.Product.Price
                    };

                    _context.OrderItems.Add(orderItem);

                    // Adjust stock via IStockService (which saves and creates notification if needed)
                    var updatedProduct = await _stockService.AdjustStockAsync(c.ProductId, -c.Quantity);
                    if (updatedProduct == null)
                    {
                        throw new InvalidOperationException($"Failed to update stock for product id {c.ProductId}.");
                    }
                }

                // Clear user's cart
                _context.Carts.RemoveRange(cartItems);

                // MARK coupon used and decrement usage limit (if coupon was applied)
                if (userCoupon != null && coupon != null)
                {
                    userCoupon.IsUsed = true;
                    userCoupon.UsedDate = DateTime.UtcNow;

                    // decrement coupon usage limit (protect from negative)
                    coupon.UsageLimit = Math.Max(0, coupon.UsageLimit - 1);

                    // persist the coupon/userCoupon changes
                    _context.UserCoupons.Update(userCoupon);
                    _context.Coupons.Update(coupon);
                }

                // Save all pending changes (order items, cart removal, coupon changes)
                await _context.SaveChangesAsync();

                // commit transaction
                await tx.CommitAsync();

                // Optionally: you can add the discount info to response if needed
                return new OrderResponseDto
                {
                    OrderId = order.OrderId,
                    UserId = order.UserId,
                    OrderDate = order.OrderDate,
                    TotalAmount = order.TotalAmount,
                    Status = order.Status
                };
            }
            catch
            {
                await tx.RollbackAsync();
                throw;
            }
        }

        /// <summary>
        /// Get order by id for the user. Returns null if not found.
        /// </summary>
        public async Task<Order?> GetOrderByIdAsync(int orderId, int userId)
        {
            return await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.OrderId == orderId && o.UserId == userId);
        }
    }
}
