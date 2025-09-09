using System.Collections.Generic;
using System.Threading.Tasks;
using ShopForHome.API.Models;

namespace ShopForHome.API.Services
{
    public interface IStockService
    {
        Task<IEnumerable<Product>> GetAllAsync();
        Task<IEnumerable<Product>> GetLowStockAsync(int threshold = 10);
        Task<Product?> AdjustStockAsync(int productId, int delta); // delta can be negative/positive
        Task<IEnumerable<Notification>> GetNotificationsAsync();
        Task MarkNotificationReadAsync(int notificationId);
    }
}
