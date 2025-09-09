using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopForHome.API.DTOs;
using ShopForHome.API.Services;
using System.Security.Claims;

namespace ShopForHome.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CouponsController : ControllerBase
    {
        private readonly ICouponService _couponService;

        public CouponsController(ICouponService couponService)
        {
            _couponService = couponService;
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<CouponDto>>> GetCoupons()
        {
            var coupons = await _couponService.GetAllCouponsAsync();
            return Ok(coupons);
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<CouponDto>> GetCoupon(int id)
        {
            var coupon = await _couponService.GetCouponByIdAsync(id);
            if (coupon == null)
                return NotFound();

            return Ok(coupon);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<CouponDto>> CreateCoupon(CreateCouponDto createCouponDto)
        {
            var coupon = await _couponService.CreateCouponAsync(createCouponDto);
            return CreatedAtAction(nameof(GetCoupon), new { id = coupon.CouponId }, coupon);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<CouponDto>> UpdateCoupon(int id, CreateCouponDto updateCouponDto)
        {
            var coupon = await _couponService.UpdateCouponAsync(id, updateCouponDto);
            if (coupon == null)
                return NotFound();

            return Ok(coupon);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCoupon(int id)
        {
            var result = await _couponService.DeleteCouponAsync(id);
            if (!result)
                return NotFound();

            return NoContent();
        }

        // GET api/Coupons/{id}/assigned
        [HttpGet("{id}/assigned")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAssignedUsers(int id)
        {
            var list = await _couponService.GetAssignedUsersAsync(id);
            return Ok(list);
        }

        [HttpPost("assign")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AssignCouponToUsers([FromBody] AssignCouponDto assignCouponDto)
        {
            if (assignCouponDto == null || assignCouponDto.UserIds == null || !assignCouponDto.UserIds.Any())
                return BadRequest(new { message = "Invalid payload." });

            await _couponService.AssignCouponToUsersAsync(assignCouponDto.CouponId, assignCouponDto.UserIds);
            return Ok(new { message = "Coupon assigned successfully" });
        }

        [HttpGet("my-coupons")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<CouponDto>>> GetMyCoupons()
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized(new { message = "Invalid user id in token." });

            var coupons = await _couponService.GetUserCouponsAsync(userId.Value);
            return Ok(coupons);
        }

        [HttpPost("validate/{couponCode}")]
        [Authorize]
        public async Task<ActionResult> ValidateCoupon(string couponCode)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized(new { message = "Invalid user id in token." });

            var isValid = await _couponService.ValidateCouponAsync(couponCode, userId.Value);
            return Ok(new { isValid });
        }

        // Apply coupon (checkout) - validates & marks used atomically
        [HttpPost("apply")]
        [Authorize]
        public async Task<ActionResult> ApplyCoupon([FromBody] ApplyCouponDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.CouponCode))
                return BadRequest(new { message = "couponCode is required." });

            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized(new { message = "Invalid user id in token." });

            // Now call service with non-nullable int
            var (Success, Message, Coupon) = await _couponService.ApplyCouponForUserAsync(dto.CouponCode, userId.Value);
            if (!Success) return BadRequest(new { message = Message });

            return Ok(new { message = Message, coupon = Coupon });
        }

        // Optional: mark usercoupon used by id (admin/order finalization)
        [HttpPost("mark-used/{userCouponId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> MarkUserCouponUsed(int userCouponId)
        {
            var result = await _couponService.MarkUserCouponUsedAsync(userCouponId);
            if (!result) return NotFound();
            return Ok(new { message = "Marked used." });
        }

        private int? GetCurrentUserId()
        {
            // Try various claim names (NameIdentifier, id, sub)
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                       ?? User.FindFirst("id")?.Value
                       ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(idClaim)) return null;

            // If your identity uses integer IDs:
            if (int.TryParse(idClaim, out var intId))
                return intId;

            // If identity uses string GUIDs, return null here and consider changing UserCoupon.UserId to string.
            return null;
        }
    }
}
