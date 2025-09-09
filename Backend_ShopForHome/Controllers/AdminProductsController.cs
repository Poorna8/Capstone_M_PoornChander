using System;
using System.Collections.Generic;
using System.IO;
using System.Threading.Tasks;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

using ShopForHome.API.Data;
using ShopForHome.API.DTOs;
using ShopForHome.API.Models;
using ShopForHome.API.Services;

namespace ShopForHome.API.Controllers
{
    [ApiController]
    [Route("api/admin/products")]
    [Authorize(Roles = "Admin")]
    public class AdminProductsController : ControllerBase
    {
        private readonly IProductService _svc;
        private readonly ILogger<AdminProductsController> _logger;

        public AdminProductsController(IProductService svc, ILogger<AdminProductsController> logger)
        {
            _svc = svc ?? throw new ArgumentNullException(nameof(svc));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        // GET api/admin/products
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var list = await _svc.GetAllProductsAsync();
            return Ok(list);
        }

        // GET api/admin/products/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> Get(int id)
        {
            var p = await _svc.GetProductByIdAsync(id);
            if (p == null) return NotFound();
            return Ok(p);
        }

        // POST api/admin/products
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateProductDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var created = await _svc.CreateProductAsync(dto);
            return CreatedAtAction(nameof(Get), new { id = created.ProductId }, created);
        }

        // PUT api/admin/products/{id}
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateProductDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var updated = await _svc.UpdateProductAsync(id, dto);
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        // DELETE api/admin/products/{id}
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var ok = await _svc.DeleteProductAsync(id);
            if (!ok) return NotFound();
            return NoContent();
        }

        // GET api/admin/products/category/{categoryId}
        [HttpGet("category/{categoryId:int}")]
        public async Task<IActionResult> ByCategory(int categoryId)
        {
            var items = await _svc.GetProductsByCategoryAsync(categoryId);
            return Ok(items);
        }

        // POST api/admin/products/search
        [HttpPost("search")]
        public async Task<IActionResult> Search([FromBody] ProductSearchCriteria criteria)
        {
            var items = await _svc.SearchProductsAsync(criteria);
            return Ok(items);
        }

        // POST api/admin/products/bulk
        [HttpPost("bulk")]
        public async Task<IActionResult> BulkCreate([FromBody] List<CreateProductDto> products)
        {
            if (products == null || products.Count == 0) return BadRequest("No products provided");
            var ok = await _svc.BulkCreateProductsAsync(products);
            if (!ok) return BadRequest("Bulk create failed");
            return Ok();
        }

        // GET api/admin/products/low-stock?threshold=10
        [HttpGet("low-stock")]
        public async Task<IActionResult> LowStock([FromQuery] int threshold = 10)
        {
            var items = await _svc.GetLowStockProductsAsync(threshold);
            return Ok(items);
        }

        // POST api/admin/products/{id}/image
        [HttpPost("{id:int}/image")]
        [RequestSizeLimit(10_000_000)]
        public async Task<IActionResult> UploadImage(int id, IFormFile file)
        {
            if (file == null || file.Length == 0) return BadRequest("No file uploaded");

            var product = await _svc.GetProductByIdAsync(id);
            if (product == null) return NotFound();

            var uploads = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            if (!Directory.Exists(uploads)) Directory.CreateDirectory(uploads);

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            var filePath = Path.Combine(uploads, fileName);

            try
            {
                using (var stream = System.IO.File.Create(filePath))
                {
                    await file.CopyToAsync(stream);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to save uploaded image for product {ProductId}", id);
                return StatusCode(StatusCodes.Status500InternalServerError, "Failed to save file");
            }

            // Build a relative URL (adjust if using CDN)
            var imageUrl = $"/uploads/{fileName}";

            // Update product image url via your service (call UpdateProductAsync)
            var updateDto = new UpdateProductDto
            {
                ProductName = product.ProductName,
                Description = product.Description,
                Price = product.Price,
                Stock = product.Stock,
                CategoryId = product.CategoryId,
                ImageUrl = imageUrl,
                Rating = product.Rating,
                IsActive = product.IsActive
            };

            var updated = await _svc.UpdateProductAsync(id, updateDto);
            if (updated == null)
            {
                // revert saved file? For now just log and return error
                _logger.LogWarning("Image uploaded but update failed for product {ProductId}", id);
                return StatusCode(StatusCodes.Status500InternalServerError, "Failed to update product with image URL");
            }

            return Ok(new { imageUrl });
        }
    }
}
