using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace CustomerProjectManagement.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class ReportController : ControllerBase
{
    private readonly IReportService _reportService;
    private readonly IPdfService _pdfService;
    private readonly ILogger<ReportController> _logger;

    public ReportController(
        IReportService reportService,
        IPdfService pdfService,
        ILogger<ReportController> logger)
    {
        _reportService = reportService;
        _pdfService = pdfService;
        _logger = logger;
    }

    [HttpGet("revenue-analysis")]
    public async Task<ActionResult<RevenueAnalysisReportDto>> GetRevenueAnalysisReport(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        try
        {
            var report = await _reportService.GetRevenueAnalysisReportAsync(startDate, endDate);
            return Ok(report);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating revenue analysis report");
            return StatusCode(500, "An error occurred while generating the report");
        }
    }

    [HttpGet("revenue-analysis/pdf")]
    public async Task<IActionResult> GetRevenueAnalysisReportPdf(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        try
        {
            var report = await _reportService.GetRevenueAnalysisReportAsync(startDate, endDate);
            var pdfBytes = await _pdfService.GenerateRevenueAnalysisReportPdf(report);

            return File(pdfBytes, "application/pdf", $"דוח_הכנסות_{DateTime.Now:yyyyMMdd}.pdf");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating revenue analysis PDF");
            return StatusCode(500, "An error occurred while generating the PDF");
        }
    }

    [HttpGet("expense-breakdown")]
    public async Task<ActionResult<ExpenseBreakdownReportDto>> GetExpenseBreakdownReport(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        try
        {
            var report = await _reportService.GetExpenseBreakdownReportAsync(startDate, endDate);
            return Ok(report);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating expense breakdown report");
            return StatusCode(500, "An error occurred while generating the report");
        }
    }

    [HttpGet("expense-breakdown/pdf")]
    public async Task<IActionResult> GetExpenseBreakdownReportPdf(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        try
        {
            var report = await _reportService.GetExpenseBreakdownReportAsync(startDate, endDate);
            var pdfBytes = await _pdfService.GenerateExpenseBreakdownReportPdf(report);

            return File(pdfBytes, "application/pdf", $"דוח_הוצאות_{DateTime.Now:yyyyMMdd}.pdf");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating expense breakdown PDF");
            return StatusCode(500, "An error occurred while generating the PDF");
        }
    }

    [HttpGet("project-profitability")]
    public async Task<ActionResult<SimplifiedProjectProfitabilityReportDto>> GetProjectProfitabilityReport(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        try
        {
            var report = await _reportService.GetProjectProfitabilityReportForPdfAsync(startDate, endDate);
            return Ok(report);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating project profitability report");
            return StatusCode(500, "An error occurred while generating the report");
        }
    }

    [HttpGet("project-profitability/pdf")]
    public async Task<IActionResult> GetProjectProfitabilityReportPdf(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        try
        {
            var report = await _reportService.GetProjectProfitabilityReportForPdfAsync(startDate, endDate);
            var pdfBytes = await _pdfService.GenerateProjectProfitabilityReportPdf(report);

            return File(pdfBytes, "application/pdf", $"רווחיות_פרויקטים_{DateTime.Now:yyyyMMdd}.pdf");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating project profitability PDF");
            return StatusCode(500, "An error occurred while generating the PDF");
        }
    }


    [HttpPost("seed-payments")]
    public async Task<IActionResult> SeedPaymentData()
    {
        try
        {
            await _reportService.SeedPaymentDataAsync();
            return Ok(new { message = "Payment data seeded successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error seeding payment data");
            return StatusCode(500, "An error occurred while seeding payment data");
        }
    }

    [HttpGet("report-types")]
    public ActionResult<List<ReportTypeDto>> GetReportTypes()
    {
        var reportTypes = new List<ReportTypeDto>
        {
            new ReportTypeDto
            {
                Id = "revenue-analysis",
                Name = "Revenue Analysis",
                Description = "Detailed breakdown of revenue streams, payment status, and collection rates",
                Icon = "TrendingUp",
                RequiredParams = new List<string> { "startDate", "endDate" }
            },
            new ReportTypeDto
            {
                Id = "expense-breakdown",
                Name = "Expense Breakdown",
                Description = "Comprehensive analysis of expenses by category, project, and time period",
                Icon = "PieChart",
                RequiredParams = new List<string> { "startDate", "endDate" }
            },
            new ReportTypeDto
            {
                Id = "project-profitability",
                Name = "Project Profitability",
                Description = "Project-wise profit and loss analysis with ROI calculations",
                Icon = "BarChart",
                RequiredParams = new List<string> { "startDate", "endDate" }
            }
        };

        return Ok(reportTypes);
    }
}

public class ReportTypeDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
    public List<string> RequiredParams { get; set; } = new();
}