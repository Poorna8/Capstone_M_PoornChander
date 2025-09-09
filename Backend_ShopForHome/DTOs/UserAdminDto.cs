namespace ShopForHome.API.DTOs
{
    public class UserAdminDto
    {
        public int UserId { get; set; } // 0 for create
        public string Username { get; set; }
        public string Email { get; set; }
        public string? FirstName { get; set; }
       public string? LastName { get; set; }
        public string Role { get; set; } = "User";
        public bool IsActive { get; set; } = true;

        // Optional: only used when creating/updating password
        public string? Password { get; set; }
    }
}
