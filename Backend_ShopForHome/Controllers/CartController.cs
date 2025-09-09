using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopForHome.API.DTOs;
using ShopForHome.API.Services;
using System.Security.Claims;

namespace ShopForHome.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CartController : ControllerBase
    {
        private readonly ICartService _cartService;
        private readonly IOrderService _orderService;

        public CartController(ICartService cartService, IOrderService orderService)
        {
            _cartService = cartService;
            _orderService = orderService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CartDto>>> GetCartItems()
        {
            var userId = GetCurrentUserId();
            var cartItems = await _cartService.GetCartItemsAsync(userId);
            return Ok(cartItems);
        }

        [HttpPost]
        public async Task<ActionResult<CartDto>> AddToCart(AddToCartDto addToCartDto)
        {
            var userId = GetCurrentUserId();
            var cartItem = await _cartService.AddToCartAsync(userId, addToCartDto);
            return Ok(cartItem);
        }

        [HttpPut("{cartId}")]
        public async Task<ActionResult<CartDto>> UpdateCartItem(int cartId, UpdateCartDto updateCartDto)
        {
            var userId = GetCurrentUserId();
            var cartItem = await _cartService.UpdateCartItemAsync(userId, cartId, updateCartDto);
            if (cartItem == null)
                return NotFound();

            return Ok(cartItem);
        }

        [HttpDelete("{cartId}")]
        public async Task<IActionResult> RemoveFromCart(int cartId)
        {
            var userId = GetCurrentUserId();
            var result = await _cartService.RemoveFromCartAsync(userId, cartId);
            if (!result)
                return NotFound();

            return NoContent();
        }

        [HttpDelete("clear")]
        public async Task<IActionResult> ClearCart()
        {
            var userId = GetCurrentUserId();
            await _cartService.ClearCartAsync(userId);
            return NoContent();
        }

        // NEW: Checkout endpoint - creates an order from user's cart
        // POST: api/cart/checkout
        [HttpPost("checkout")]
        public async Task<IActionResult> Checkout([FromBody] CreateOrderDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == 0) return Unauthorized();

            try
            {
                var createdOrder = await _orderService.CreateOrderAsync(userId, dto);
                return Ok(createdOrder);
            }
            catch (InvalidOperationException ex)
            {
                // e.g., cart empty, not enough stock, etc.
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                // log exception (use your logger)
                return StatusCode(500, new { message = "Failed to create order.", detail = ex.Message });
            }
        }

        private int GetCurrentUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        }
    }
}
