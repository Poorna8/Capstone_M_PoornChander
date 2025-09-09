using Microsoft.EntityFrameworkCore;
using ShopForHome.API.Data;
using ShopForHome.API.DTOs;
using ShopForHome.API.Models;

namespace ShopForHome.API.Services
{
    public class CouponService : ICouponService
    {
        private readonly ApplicationDbContext _context;

        public CouponService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<CouponDto>> GetAllCouponsAsync()
        {
            return await _context.Coupons
                .Select(c => new CouponDto
                {
                    CouponId = c.CouponId,
                    CouponCode = c.CouponCode,
                    DiscountPercentage = c.DiscountPercentage,
                    DiscountAmount = c.DiscountAmount,
                    ExpiryDate = c.ExpiryDate,
                    IsActive = c.IsActive,
                    UsageLimit = c.UsageLimit
                })
                .ToListAsync();
        }

        public async Task<CouponDto?> GetCouponByIdAsync(int id)
        {
            var coupon = await _context.Coupons.FindAsync(id);
            if (coupon == null)
                return null;

            return new CouponDto
            {
                CouponId = coupon.CouponId,
                CouponCode = coupon.CouponCode,
                DiscountPercentage = coupon.DiscountPercentage,
                DiscountAmount = coupon.DiscountAmount,
                ExpiryDate = coupon.ExpiryDate,
                IsActive = coupon.IsActive,
                UsageLimit = coupon.UsageLimit
            };
        }

        public async Task<CouponDto> CreateCouponAsync(CreateCouponDto createCouponDto)
        {
            var coupon = new Coupon
            {
                CouponCode = createCouponDto.CouponCode,
                DiscountPercentage = createCouponDto.DiscountPercentage,
                DiscountAmount = createCouponDto.DiscountAmount,
                ExpiryDate = createCouponDto.ExpiryDate,
                UsageLimit = createCouponDto.UsageLimit,
                IsActive = true
            };

            _context.Coupons.Add(coupon);
            await _context.SaveChangesAsync();

            // return created coupon DTO
            return new CouponDto
            {
                CouponId = coupon.CouponId,
                CouponCode = coupon.CouponCode,
                DiscountPercentage = coupon.DiscountPercentage,
                DiscountAmount = coupon.DiscountAmount,
                ExpiryDate = coupon.ExpiryDate,
                IsActive = coupon.IsActive,
                UsageLimit = coupon.UsageLimit
            };
        }

        public async Task<CouponDto?> UpdateCouponAsync(int id, CreateCouponDto updateCouponDto)
        {
            var coupon = await _context.Coupons.FindAsync(id);
            if (coupon == null)
                return null;

            coupon.CouponCode = updateCouponDto.CouponCode;
            coupon.DiscountPercentage = updateCouponDto.DiscountPercentage;
            coupon.DiscountAmount = updateCouponDto.DiscountAmount;
            coupon.ExpiryDate = updateCouponDto.ExpiryDate;
            coupon.UsageLimit = updateCouponDto.UsageLimit;

            await _context.SaveChangesAsync();

            return new CouponDto
            {
                CouponId = coupon.CouponId,
                CouponCode = coupon.CouponCode,
                DiscountPercentage = coupon.DiscountPercentage,
                DiscountAmount = coupon.DiscountAmount,
                ExpiryDate = coupon.ExpiryDate,
                IsActive = coupon.IsActive,
                UsageLimit = coupon.UsageLimit
            };
        }

        public async Task<bool> DeleteCouponAsync(int id)
        {
            var coupon = await _context.Coupons.FindAsync(id);
            if (coupon == null)
                return false;

            coupon.IsActive = false;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> AssignCouponToUsersAsync(int couponId, List<int> userIds)
        {
            var existing = await _context.UserCoupons
                .Where(uc => uc.CouponId == couponId && userIds.Contains(uc.UserId))
                .Select(uc => uc.UserId)
                .ToListAsync();

            var toAssign = userIds.Except(existing).Select(userId => new UserCoupon
            {
                UserId = userId,
                CouponId = couponId,
                AssignedDate = DateTime.UtcNow,
                IsUsed = false
            }).ToList();

            if (toAssign.Any())
            {
                _context.UserCoupons.AddRange(toAssign);
                await _context.SaveChangesAsync();
            }

            return true;
        }

        public async Task<bool> AssignCouponToUserAsync(int userId, int couponId)
        {
            var exists = await _context.UserCoupons.AnyAsync(uc => uc.UserId == userId && uc.CouponId == couponId);
            if (exists) return true;

            var uc = new UserCoupon
            {
                UserId = userId,
                CouponId = couponId,
                AssignedDate = DateTime.UtcNow,
                IsUsed = false
            };

            _context.UserCoupons.Add(uc);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<CouponDto>> GetUserCouponsAsync(int userId)
        {
            return await _context.UserCoupons
                .Include(uc => uc.Coupon)
                .Where(uc => uc.UserId == userId && !uc.IsUsed && uc.Coupon.IsActive &&
                            (uc.Coupon.ExpiryDate == null || uc.Coupon.ExpiryDate > DateTime.UtcNow))
                .Select(uc => new CouponDto
                {
                    CouponId = uc.Coupon.CouponId,
                    CouponCode = uc.Coupon.CouponCode,
                    DiscountPercentage = uc.Coupon.DiscountPercentage,
                    DiscountAmount = uc.Coupon.DiscountAmount,
                    ExpiryDate = uc.Coupon.ExpiryDate,
                    IsActive = uc.Coupon.IsActive,
                    UsageLimit = uc.Coupon.UsageLimit
                })
                .ToListAsync();
        }

        public async Task<bool> ValidateCouponAsync(string couponCode, int userId)
        {
            var userCoupon = await _context.UserCoupons
                .Include(uc => uc.Coupon)
                .FirstOrDefaultAsync(uc => uc.UserId == userId &&
                                           uc.Coupon.CouponCode == couponCode &&
                                           !uc.IsUsed &&
                                           uc.Coupon.IsActive &&
                                           (uc.Coupon.ExpiryDate == null || uc.Coupon.ExpiryDate > DateTime.UtcNow) &&
                                           uc.Coupon.UsageLimit > 0);

            return userCoupon != null;
        }

        public async Task<UserCoupon?> GetValidUserCouponAsync(string couponCode, int userId)
        {
            return await _context.UserCoupons
                .Include(uc => uc.Coupon)
                .FirstOrDefaultAsync(uc => uc.UserId == userId &&
                                           uc.Coupon.CouponCode == couponCode &&
                                           !uc.IsUsed &&
                                           uc.Coupon.IsActive &&
                                           (uc.Coupon.ExpiryDate == null || uc.Coupon.ExpiryDate > DateTime.UtcNow) &&
                                           uc.Coupon.UsageLimit > 0);
        }

        public async Task<bool> MarkUserCouponUsedAsync(int userCouponId)
        {
            var uc = await _context.UserCoupons
                .Include(x => x.Coupon)
                .FirstOrDefaultAsync(x => x.UserCouponId == userCouponId);

            if (uc == null) return false;

            uc.IsUsed = true;
            uc.UsedDate = DateTime.UtcNow;

            if (uc.Coupon != null)
            {
                if (uc.Coupon.UsageLimit > 0)
                {
                    uc.Coupon.UsageLimit -= 1;
                    if (uc.Coupon.UsageLimit <= 0)
                        uc.Coupon.IsActive = false;
                }
            }

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<AssignedUserDto>> GetAssignedUsersAsync(int couponId)
        {
            return await _context.UserCoupons
                .Include(uc => uc.User)
                .Where(uc => uc.CouponId == couponId)
                .Select(uc => new AssignedUserDto
                {
                    UserId = uc.UserId,
                    Username = uc.User.Username,
                    Email = uc.User.Email,
                    AssignedAt = uc.AssignedDate
                })
                .ToListAsync();
        }

        /// <summary>
        /// Apply coupon: validates user-coupon, marks it used atomically and returns applied coupon details.
        /// </summary>
        public async Task<(bool Success, string Message, CouponDto? Coupon)> ApplyCouponForUserAsync(string couponCode, int userId)
        {
            using var txn = await _context.Database.BeginTransactionAsync();
            try
            {
                var userCoupon = await _context.UserCoupons
                    .Include(uc => uc.Coupon)
                    .FirstOrDefaultAsync(uc => uc.UserId == userId &&
                                               uc.Coupon.CouponCode == couponCode &&
                                               !uc.IsUsed &&
                                               uc.Coupon.IsActive &&
                                               (uc.Coupon.ExpiryDate == null || uc.Coupon.ExpiryDate > DateTime.UtcNow) &&
                                               uc.Coupon.UsageLimit > 0);

                if (userCoupon == null)
                    return (false, "Coupon not assigned, expired, used or invalid.", null);

                // mark used
                userCoupon.IsUsed = true;
                userCoupon.UsedDate = DateTime.UtcNow;

                // decrement usage limit
                var coupon = userCoupon.Coupon!;
                if (coupon.UsageLimit > 0)
                {
                    coupon.UsageLimit -= 1;
                    if (coupon.UsageLimit <= 0)
                        coupon.IsActive = false;
                }

                await _context.SaveChangesAsync();
                await txn.CommitAsync();

                var dto = new CouponDto
                {
                    CouponId = coupon.CouponId,
                    CouponCode = coupon.CouponCode,
                    DiscountPercentage = coupon.DiscountPercentage,
                    DiscountAmount = coupon.DiscountAmount,
                    ExpiryDate = coupon.ExpiryDate,
                    IsActive = coupon.IsActive,
                    UsageLimit = coupon.UsageLimit
                };

                return (true, "Coupon applied successfully.", dto);
            }
            catch (Exception ex)
            {
                await txn.RollbackAsync();
                return (false, $"Error applying coupon: {ex.Message}", null);
            }
        }

        // compatibility wrapper - returns tuple
        public async Task<(bool Success, string Message, CouponDto? Coupon)> ApplyCouponAsync(int userId, string couponCode)
        {
            return await ApplyCouponForUserAsync(couponCode, userId);
        }

        // compatibility wrapper - returns bool only
        public async Task<bool> ApplyCouponAsync(int userId, string couponCode, bool returnBoolOnly = true)
        {
            var (success, _, _) = await ApplyCouponForUserAsync(couponCode, userId);
            return success;
        }
    }
}
