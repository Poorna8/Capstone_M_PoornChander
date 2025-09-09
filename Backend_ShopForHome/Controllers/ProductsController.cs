using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopForHome.API.DTOs;
using ShopForHome.API.Services;
using System.Globalization;
//using CsvHelper;

namespace ShopForHome.API.Controllers
{
    [ApiController]
    [Route("api/products")]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;

        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }

        
        // ProductsController.cs (replace existing GetProducts)
[HttpGet]
public async Task<ActionResult<IEnumerable<ProductDto>>> GetProducts(
    [FromQuery] string? search = null,
    [FromQuery] int? categoryId = null,
    [FromQuery] decimal? minPrice = null,
    [FromQuery] decimal? maxPrice = null,
    [FromQuery] decimal? minRating = null)
{
    // If any filter provided => use search/filtering method
    if (!string.IsNullOrWhiteSpace(search) || categoryId.HasValue || minPrice.HasValue || maxPrice.HasValue || minRating.HasValue)
    {
        var criteria = new ProductSearchCriteria
        {
            Keyword = string.IsNullOrWhiteSpace(search) ? null : search,
            CategoryId = categoryId,
            MinPrice = minPrice,
            MaxPrice = maxPrice,
            MinRating = minRating
        };

        var results = await _productService.SearchProductsAsync(criteria);
        return Ok(results);
    }

    // No filters -> return all
    var products = await _productService.GetAllProductsAsync();
    return Ok(products);
}

       
        


        [HttpGet("category/{categoryId}")]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetProductsByCategory(int categoryId)
        {
            var products = await _productService.GetProductsByCategoryAsync(categoryId);
            return Ok(products);
        }

        // [HttpPost("bulk-upload")]
        // [Authorize(Roles = "Admin")]
        // public async Task<IActionResult> BulkUploadProducts(IFormFile csvFile)
        // {
        //     if (csvFile == null || csvFile.Length == 0)
        //         return BadRequest("No file uploaded");

        //     try
        //     {
        //         var products = new List<CreateProductDto>();

        //         using (var reader = new StreamReader(csvFile.OpenReadStream()))
        //         using (var csv = new CsvReader(reader, CultureInfo.InvariantCulture))
        //         {
        //             products = csv.GetRecords<CreateProductDto>().ToList();
        //         }

        //         await _productService.BulkCreateProductsAsync(products);
        //         return Ok(new { message = $"Successfully uploaded {products.Count} products" });
        //     }
        //     catch (Exception ex)
        //     {
        //         return BadRequest(new { message = $"Error processing file: {ex.Message}" });
        //     }
        // }

        [HttpGet("low-stock")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetLowStockProducts([FromQuery] int threshold = 10)
        {
            var products = await _productService.GetLowStockProductsAsync(threshold);
            return Ok(products);
        }
    }
}
