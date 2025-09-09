using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using ShopForHome.API.Data;
using ShopForHome.API.Models;

namespace ShopForHome.API.Services
{
    public class StockService : IStockService
    {
        private readonly ApplicationDbContext _context;
        private const int DefaultThreshold = 10;

        public StockService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Product>> GetAllAsync()
        {
            return await _context.Products.AsNoTracking().ToListAsync();
        }

        public async Task<IEnumerable<Product>> GetLowStockAsync(int threshold = DefaultThreshold)
        {
            return await _context.Products
                .Where(p => p.Stock < threshold)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<Product?> AdjustStockAsync(int productId, int delta)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId == productId);
            if (product == null) return null;

            product.Stock += delta;
            if (product.Stock < 0) product.Stock = 0;

            await _context.SaveChangesAsync();

            // if stock fell below threshold, create notification
            if (product.Stock < DefaultThreshold)
            {
                var note = new Notification
                {
                    Title = "Low stock",
                    Message = $"Product '{product.ProductName}' stock is low ({product.Stock}).",
                    CreatedAt = DateTime.UtcNow
                };
                _context.Notifications.Add(note);
                await _context.SaveChangesAsync();
            }

            return product;
        }

        public async Task<IEnumerable<Notification>> GetNotificationsAsync()
        {
            return await _context.Notifications
                .OrderByDescending(n => n.CreatedAt)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task MarkNotificationReadAsync(int notificationId)
        {
            var n = await _context.Notifications.FindAsync(notificationId);
            if (n == null) return;
            n.IsRead = true;
            await _context.SaveChangesAsync();
        }
    }
}
