using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ShopForHome.API.DTOs;
using ShopForHome.API.Services;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WishlistController : ControllerBase
{
    private readonly IWishlistService _wishlistService;

    public WishlistController(IWishlistService wishlistService)
    {
        _wishlistService = wishlistService;
    }

    private int GetCurrentUserId()
    {
        return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<WishlistDto>>> GetWishlist()
    {
        var userId = GetCurrentUserId();
        var items = await _wishlistService.GetWishlistItemsAsync(userId);
        return Ok(items);
    }

    [HttpPost]
    public async Task<ActionResult<WishlistDto>> AddToWishlist(AddToWishlistDto dto)
    {
        var userId = GetCurrentUserId();
        var added = await _wishlistService.AddToWishlistAsync(userId, dto);
        if (added == null)
            return Conflict(new { message = "Product already in wishlist" });
        return Ok(added);
    }

    [HttpDelete("{wishlistId}")]
    public async Task<IActionResult> RemoveFromWishlist(int wishlistId)
    {
        var userId = GetCurrentUserId();
        var result = await _wishlistService.RemoveFromWishlistAsync(userId, wishlistId);
        if (!result) return NotFound();
        return NoContent();
    }

    [HttpGet("contains/{productId}")]
    public async Task<ActionResult<bool>> IsInWishlist(int productId)
    {
        var userId = GetCurrentUserId();
        var inWishlist = await _wishlistService.IsProductInWishlistAsync(userId, productId);
        return Ok(inWishlist);
    }
}
