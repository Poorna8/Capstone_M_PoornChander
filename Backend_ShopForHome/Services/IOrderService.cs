using ShopForHome.API.DTOs;
using ShopForHome.API.Models;
using System.Threading.Tasks;

namespace ShopForHome.API.Services
{
    public interface IOrderService
    {
        Task<OrderResponseDto> CreateOrderAsync(int userId, CreateOrderDto dto);
        Task<Order?> GetOrderByIdAsync(int orderId, int userId); // <- nullable return
    }
}
