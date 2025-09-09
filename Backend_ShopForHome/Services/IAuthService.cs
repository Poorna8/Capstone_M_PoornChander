using ShopForHome.API.DTOs;

namespace ShopForHome.API.Services
{
    public interface IAuthService
    {
        Task<LoginResponseDto> LoginAsync(LoginDto loginDto);
        Task<UserDto> RegisterAsync(CreateUserDto createUserDto);
        string GenerateJwtToken(UserDto user);
    }
}
