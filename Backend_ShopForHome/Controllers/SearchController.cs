using Microsoft.AspNetCore.Mvc;
using ShopForHome.API.DTOs;
using ShopForHome.API.Services;

namespace ShopForHome.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SearchController : ControllerBase
    {
        private readonly IProductService _productService;

        public SearchController(IProductService productService)
        {
            _productService = productService;
        }

        [HttpGet("products")]
        public async Task<ActionResult<IEnumerable<ProductDto>>> SearchProducts(
            [FromQuery] string keyword,
            [FromQuery] decimal? minPrice,
            [FromQuery] decimal? maxPrice,
            [FromQuery] int? categoryId,
            [FromQuery] decimal? minRating)
        {
            var searchCriteria = new ProductSearchCriteria
            {
                Keyword = keyword,
                MinPrice = minPrice,
                MaxPrice = maxPrice,
                CategoryId = categoryId,
                MinRating = minRating
            };

            var products = await _productService.SearchProductsAsync(searchCriteria);
            return Ok(products);
        }
    }
}
