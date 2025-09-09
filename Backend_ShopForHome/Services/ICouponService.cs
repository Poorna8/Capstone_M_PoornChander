using ShopForHome.API.DTOs;
using ShopForHome.API.Models;

namespace ShopForHome.API.Services
{
    public interface ICouponService
    {
        Task<IEnumerable<CouponDto>> GetAllCouponsAsync();
        Task<CouponDto?> GetCouponByIdAsync(int id); // nullable if not found
        Task<CouponDto> CreateCouponAsync(CreateCouponDto createCouponDto);
        Task<CouponDto?> UpdateCouponAsync(int id, CreateCouponDto updateCouponDto); // nullable
        Task<bool> DeleteCouponAsync(int id);

        // assignment methods
        Task<bool> AssignCouponToUsersAsync(int couponId, List<int> userIds);
        Task<bool> AssignCouponToUserAsync(int userId, int couponId);

        Task<IEnumerable<CouponDto>> GetUserCouponsAsync(int userId);
        Task<bool> ValidateCouponAsync(string couponCode, int userId);
        Task<UserCoupon?> GetValidUserCouponAsync(string couponCode, int userId);
        Task<bool> MarkUserCouponUsedAsync(int userCouponId);
        Task<IEnumerable<AssignedUserDto>> GetAssignedUsersAsync(int couponId);

        // apply coupon methods
        Task<(bool Success, string Message, CouponDto? Coupon)> ApplyCouponForUserAsync(string couponCode, int userId);

        // compatibility wrappers (implementations provided)
        Task<(bool Success, string Message, CouponDto? Coupon)> ApplyCouponAsync(int userId, string couponCode);
        Task<bool> ApplyCouponAsync(int userId, string couponCode, bool returnBoolOnly = true);
    }
}
