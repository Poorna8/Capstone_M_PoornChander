using Microsoft.EntityFrameworkCore;
using ShopForHome.API.Data;
using ShopForHome.API.DTOs;
using ShopForHome.API.Models;

public class UserService : IUserService
{
    private readonly ApplicationDbContext _db;

    public UserService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<IEnumerable<UserAdminDto>> GetAllAsync()
    {
        return await _db.Users
            .Select(u => new UserAdminDto {
                UserId = u.UserId,
                Username = u.Username,
                Email = u.Email,
                FirstName = u.FirstName,
                LastName = u.LastName,
                Role = u.Role,
                IsActive = u.IsActive
            })
            .ToListAsync();
    }

    public async Task<UserAdminDto?> GetByIdAsync(int id)
    {
        var u = await _db.Users.FindAsync(id);
        if (u == null) return null;
        return new UserAdminDto {
            UserId = u.UserId,
            Username = u.Username,
            Email = u.Email,
            FirstName = u.FirstName,
            LastName = u.LastName,
            Role = u.Role,
            IsActive = u.IsActive
        };
    }

    public async Task<UserAdminDto> CreateAsync(UserAdminDto dto)
    {
        if (await _db.Users.AnyAsync(x => x.Username == dto.Username))
            throw new ArgumentException("Username already exists.");

        if (await _db.Users.AnyAsync(x => x.Email == dto.Email))
            throw new ArgumentException("Email already exists.");

        var u = new User
        {
            Username = dto.Username,
            Email = dto.Email,
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Role = string.IsNullOrWhiteSpace(dto.Role) ? "User" : dto.Role,
            IsActive = dto.IsActive,
            CreatedDate = DateTime.UtcNow,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password ?? "ChangeMe@123")
        };

        _db.Users.Add(u);
        await _db.SaveChangesAsync();

        dto.UserId = u.UserId;
        dto.Password = null;
        return dto;
    }

    public async Task<UserAdminDto> UpdateAsync(int id, UserAdminDto dto)
    {
        var u = await _db.Users.FindAsync(id);
        if (u == null) throw new KeyNotFoundException("User not found.");

        // unique checks if username/email changed
        if (!string.Equals(u.Username, dto.Username, StringComparison.OrdinalIgnoreCase))
        {
            if (await _db.Users.AnyAsync(x => x.Username == dto.Username && x.UserId != id))
                throw new ArgumentException("Username already exists.");
            u.Username = dto.Username;
        }

        if (!string.Equals(u.Email, dto.Email, StringComparison.OrdinalIgnoreCase))
        {
            if (await _db.Users.AnyAsync(x => x.Email == dto.Email && x.UserId != id))
                throw new ArgumentException("Email already exists.");
            u.Email = dto.Email;
        }

        u.FirstName = dto.FirstName;
        u.LastName = dto.LastName;
        u.Role = dto.Role;
        u.IsActive = dto.IsActive;

        if (!string.IsNullOrWhiteSpace(dto.Password))
        {
            u.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);
        }

        await _db.SaveChangesAsync();

        dto.Password = null;
        dto.UserId = u.UserId;
        return dto;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var u = await _db.Users.FindAsync(id);
        if (u == null) return false;
        _db.Users.Remove(u);
        await _db.SaveChangesAsync();
        return true;
    }
}
