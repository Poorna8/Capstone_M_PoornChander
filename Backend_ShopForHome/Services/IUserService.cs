using ShopForHome.API.DTOs;

public interface IUserService
{
    Task<IEnumerable<UserAdminDto>> GetAllAsync();
    Task<UserAdminDto?> GetByIdAsync(int id);
    Task<UserAdminDto> CreateAsync(UserAdminDto dto);
    Task<UserAdminDto> UpdateAsync(int id, UserAdminDto dto);
    Task<bool> DeleteAsync(int id);
}
