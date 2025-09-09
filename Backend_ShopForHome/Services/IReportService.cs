using ShopForHome.API.DTOs;

namespace ShopForHome.API.Services
{
    public interface IReportService
    {
        Task<SalesReportDto> GenerateSalesReportAsync(DateTime startDate, DateTime endDate);
    }
}
