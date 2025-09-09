using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using ShopForHome.API.Data;
using ShopForHome.API.Services;
using System.Text;
//using ShopForHome.API.Hubs; // <-- for NotificationHub (example)

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Add Authentication BEFORE AddControllers
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"])),
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["Jwt:Audience"],
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

// Add Authorization
builder.Services.AddAuthorization();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp",
        policy => policy
            .WithOrigins("http://localhost:4200")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials());
});

// Register Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<ICartService, CartService>();
builder.Services.AddScoped<ICouponService, CouponService>();
builder.Services.AddScoped<IReportService, ReportService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IWishlistService, WishlistService>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IStockService, StockService>();


builder.Services.AddControllers();

// Add SignalR
//builder.Services.AddSignalR();

// Add Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "ShopForHome API",
        Version = "v1",
        Description = "E-commerce API for ShopForHome application"
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer' [space] and then your token.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] {}
        }
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage(); // show real errors
}

// Enable Swagger (available at /swagger)
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "ShopForHome API V1");
    // Use "swagger" route prefix so the SPA or static index.html at root won't override Swagger
    c.RoutePrefix = "swagger";
});

app.UseHttpsRedirection();
app.UseCors("AllowAngularApp");

// Authentication must come before Authorization
app.UseAuthentication();
app.UseAuthorization();

app.UseStaticFiles();
app.MapControllers();

// Map SignalR hub(s)
//app.MapHub<NotificationHub>("/hubs/notifications");

// Ensure database is created and seed admin
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    context.Database.EnsureCreated();

    try
    {
        var adminUsername = Environment.GetEnvironmentVariable("ADMIN_USERNAME") ?? "admin";
        var adminEmail = Environment.GetEnvironmentVariable("ADMIN_EMAIL") ?? "admin@shopforhome.local";
        var adminPassword = Environment.GetEnvironmentVariable("ADMIN_PASSWORD") ?? "Admin@123";

        var existingAdmin = context.Users.FirstOrDefault(u => u.Username == adminUsername || u.Email == adminEmail);

        if (existingAdmin != null)
        {
            existingAdmin.PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword);
            if (string.IsNullOrWhiteSpace(existingAdmin.Role))
                existingAdmin.Role = "Admin";

            context.SaveChanges();
            Console.WriteLine($"[DEV] Existing admin found. Password reset for '{existingAdmin.Username}'.");
        }
        else
        {
            var newAdmin = new ShopForHome.API.Models.User
            {
                Username = adminUsername,
                Email = adminEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword),
                FirstName = "Admin",
                LastName = "User",
                Role = "Admin",
                CreatedDate = DateTime.UtcNow,
                IsActive = true
            };

            context.Users.Add(newAdmin);
            context.SaveChanges();
            Console.WriteLine($"[DEV] New admin created: '{adminUsername}' with email '{adminEmail}'.");
        }
    }
    catch (Exception ex)
    {
        Console.WriteLine("[DEV] Admin seed/reset failed: " + ex.Message);
    }
}

app.Run();