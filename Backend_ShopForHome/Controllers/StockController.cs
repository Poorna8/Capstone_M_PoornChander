using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopForHome.API.DTOs;
using ShopForHome.API.Services;

namespace ShopForHome.API.Controllers
{
    [ApiController]
    [Route("api/admin/[controller]")]
    [Authorize(Roles = "Admin")]
    public class StockController : ControllerBase
    {
        private readonly IStockService _stockService;

        public StockController(IStockService stockService)
        {
            _stockService = stockService;
        }

        // GET: api/admin/stock
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var products = await _stockService.GetAllAsync();

            var dtos = products.Select(p => new ProductStockDto
            {
                ProductId = p.ProductId,
                ProductName = p.ProductName,
                Stock = p.Stock,
                Price = p.Price,
                ImageUrl = p.ImageUrl
            });

            return Ok(dtos);
        }

        // GET: api/admin/stock/low?threshold=10
        [HttpGet("low")]
        public async Task<IActionResult> GetLow([FromQuery] int threshold = 10)
        {
            var products = await _stockService.GetLowStockAsync(threshold);

            var dtos = products.Select(p => new ProductStockDto
            {
                ProductId = p.ProductId,
                ProductName = p.ProductName,
                Stock = p.Stock,
                Price = p.Price,
                ImageUrl = p.ImageUrl
            });

            return Ok(dtos);
        }

        // PUT: api/admin/stock/{productId}/adjust
        // Accepts JSON body: { "delta": -1 }
        [HttpPut("{productId}/adjust")]
        public async Task<IActionResult> Adjust(int productId, [FromBody] AdjustStockDto body)
        {
            if (body == null)
                return BadRequest("Request body is required. Example: { \"delta\": -1 }");

            var product = await _stockService.AdjustStockAsync(productId, body.Delta);
            if (product == null) return NotFound();

            var dto = new ProductStockDto
            {
                ProductId = product.ProductId,
                ProductName = product.ProductName,
                Stock = product.Stock,
                Price = product.Price,
                ImageUrl = product.ImageUrl
            };

            return Ok(dto);
        }

        // GET: api/admin/stock/notifications
        [HttpGet("notifications")]
        public async Task<IActionResult> GetNotifications()
        {
            var notes = await _stockService.GetNotificationsAsync();

            var dtos = notes.Select(n => new NotificationDto
            {
                NotificationId = n.NotificationId,
                Title = n.Title,
                Message = n.Message,
                IsRead = n.IsRead,
                CreatedAt = n.CreatedAt
            });

            return Ok(dtos);
        }

        // PUT: api/admin/stock/notifications/{id}/read
        [HttpPut("notifications/{id}/read")]
        public async Task<IActionResult> MarkNotificationRead(int id)
        {
            await _stockService.MarkNotificationReadAsync(id);
            return NoContent();
        }
    }
}
