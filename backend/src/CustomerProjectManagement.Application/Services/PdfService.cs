using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Domain.Enums;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace CustomerProjectManagement.Application.Services;

public class PdfService : IPdfService
{
    static PdfService()
    {
        QuestPDF.Settings.License = LicenseType.Community;
    }

    // Helper method to translate PaymentStatus to Hebrew
    private string GetPaymentStatusInHebrew(PaymentStatus status)
    {
        return status switch
        {
            PaymentStatus.Pending => "ממתין",
            PaymentStatus.Received => "התקבל",
            PaymentStatus.Overdue => "באיחור",
            _ => status.ToString()
        };
    }

    public Task<byte[]> GenerateRevenueAnalysisReportPdf(RevenueAnalysisReportDto report)
    {
        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2, Unit.Centimetre);
                page.PageColor(Colors.White);
                page.DefaultTextStyle(x => x.FontSize(11).DirectionFromRightToLeft());

                page.Header()
                    .AlignRight()
                    .Text("דוח ניתוח הכנסות")
                    .SemiBold().FontSize(20).FontColor(Colors.Blue.Darken3);

                page.Content()
                    .ContentFromRightToLeft()
                    .PaddingVertical(1, Unit.Centimetre)
                    .Column(x =>
                    {
                        x.Spacing(20);

                        x.Item().AlignRight().Text($"תקופת הדוח: {report.DateRange.StartDate:dd/MM/yyyy} עד {report.DateRange.EndDate:dd/MM/yyyy}")
                            .FontSize(12);

                        // Summary Section
                        x.Item().Background(Colors.Grey.Lighten3).Padding(10).Column(column =>
                        {
                            column.Item().AlignRight().Text("סיכום").FontSize(14).SemiBold();
                            column.Item().PaddingTop(10).Row(row =>
                            {
                                row.RelativeItem().AlignRight().Text($"סך הכנסות: ₪{report.TotalRevenue:N0}");
                                row.RelativeItem().AlignRight().Text($"הכנסות שהתקבלו: ₪{report.ReceivedRevenue:N0}");
                            });
                            column.Item().PaddingTop(5).Row(row =>
                            {
                                row.RelativeItem().AlignRight().Text($"הכנסות ממתינות: ₪{report.PendingRevenue:N0}");
                                row.RelativeItem().AlignRight().Text($"הכנסות באיחור: ₪{report.OverdueRevenue:N0}");
                            });
                            column.Item().PaddingTop(5).Row(row =>
                            {
                                row.RelativeItem().AlignRight().Text($"שיעור גבייה: {report.CollectionRate:N2}%");
                                row.RelativeItem().AlignRight().Text("");
                            });
                        });

                        // Revenue Details - RTL Layout
                        if (report.RevenueDetails.Any())
                        {
                            x.Item().AlignRight().Text("פרטי הכנסות").FontSize(14).SemiBold();

                            // Header Row
                            x.Item().Background(Colors.Grey.Lighten1).Padding(5).Row(row =>
                            {
                                row.RelativeItem(2).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("לקוח").SemiBold();
                                row.RelativeItem(2).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("פרויקט").SemiBold();
                                row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("סכום הצעה").SemiBold();
                                row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("סכום סגירה").SemiBold();
                                row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("יתרה לתשלום").SemiBold();
                                row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("סטטוס").SemiBold();
                                row.RelativeItem(1).AlignRight().Text("ימי איחור").SemiBold();
                            });

                            // Data Rows
                            foreach (var detail in report.RevenueDetails)
                            {
                                x.Item().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Row(row =>
                                {
                                    row.RelativeItem(2).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text(detail.CustomerName);
                                    row.RelativeItem(2).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text(detail.ProjectName);
                                    row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text($"₪{detail.QuoteAmount:N0}");
                                    row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text($"₪{detail.ClosingAmount:N0}");
                                    row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text($"₪{detail.BalanceDue:N0}");
                                    row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text(GetPaymentStatusInHebrew(detail.PaymentStatus));
                                    row.RelativeItem(1).AlignRight().Text(detail.DaysOverdue > 0 ? detail.DaysOverdue.ToString() : "-");
                                });
                            }
                        }
                    });

                page.Footer()
                    .AlignCenter()
                    .Text(x =>
                    {
                        x.Span("הופק בתאריך: ");
                        x.Span($"{report.GeneratedAt:dd/MM/yyyy HH:mm:ss}");
                    });
            });
        });

        return Task.FromResult(document.GeneratePdf());
    }

    public Task<byte[]> GenerateExpenseBreakdownReportPdf(ExpenseBreakdownReportDto report)
    {
        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2, Unit.Centimetre);
                page.PageColor(Colors.White);
                page.DefaultTextStyle(x => x.FontSize(11).DirectionFromRightToLeft());

                page.Header()
                    .AlignRight()
                    .Text("דוח פירוט הוצאות")
                    .SemiBold().FontSize(20).FontColor(Colors.Red.Darken3);

                page.Content()
                    .ContentFromRightToLeft()
                    .PaddingVertical(1, Unit.Centimetre)
                    .Column(x =>
                    {
                        x.Spacing(20);

                        x.Item().AlignRight().Text($"תקופת הדוח: {report.DateRange.StartDate:dd/MM/yyyy} עד {report.DateRange.EndDate:dd/MM/yyyy}")
                            .FontSize(12);

                        // Summary Section
                        x.Item().Background(Colors.Grey.Lighten3).Padding(10).Column(column =>
                        {
                            column.Item().AlignRight().Text("סיכום").FontSize(14).SemiBold();
                            column.Item().PaddingTop(10).Row(row =>
                            {
                                row.RelativeItem().AlignRight().Text($"סך הוצאות: ₪{report.TotalExpenses:N0}");
                                row.RelativeItem().AlignRight().Text("");
                            });
                        });

                        // Expenses by Category
                        if (report.ExpensesByCategory.Any())
                        {
                            x.Item().AlignRight().Text("הוצאות לפי קטגוריה").FontSize(14).SemiBold();
                            // Header Row for Categories
                            x.Item().Background(Colors.Grey.Lighten1).Padding(5).Row(row =>
                            {
                                row.RelativeItem(2).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("קטגוריה").SemiBold();
                                row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("סכום").SemiBold();
                                row.RelativeItem(1).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("אחוז").SemiBold();
                                row.RelativeItem(1).AlignRight().Text("כמות").SemiBold();
                            });

                            // Data Rows for Categories
                            foreach (var category in report.ExpensesByCategory)
                            {
                                x.Item().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Row(row =>
                                {
                                    row.RelativeItem(2).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text(category.CategoryName);
                                    row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text($"₪{category.Amount:N0}");
                                    row.RelativeItem(1).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text($"{category.Percentage:N2}%");
                                    row.RelativeItem(1).AlignRight().Text(category.Count.ToString());
                                });
                            }
                        }

                        // Expense Details Table (limited to top 20)
                        if (report.ExpenseDetails.Any())
                        {
                            x.Item().AlignRight().Text("הוצאות אחרונות (20 ראשונות)").FontSize(14).SemiBold();
                            // Header Row for Expense Details
                            x.Item().Background(Colors.Grey.Lighten1).Padding(5).Row(row =>
                            {
                                row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("תאריך").SemiBold();
                                row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("קטגוריה").SemiBold();
                                row.RelativeItem(2).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("תיאור").SemiBold();
                                row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text("סכום").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("פרויקט").SemiBold();
                            });

                            // Data Rows for Expense Details
                            foreach (var detail in report.ExpenseDetails.Take(20))
                            {
                                x.Item().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Row(row =>
                                {
                                    row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text($"{detail.ExpenseDate:dd/MM/yyyy}");
                                    row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text(detail.CategoryName);
                                    row.RelativeItem(2).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text(detail.Description);
                                    row.RelativeItem(1.5f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(5).AlignRight().Text($"₪{detail.Amount:N0}");
                                    row.RelativeItem(1.5f).AlignRight().Text(detail.ProjectAllocation ?? "-");
                                });
                            }
                        }
                    });

                page.Footer()
                    .AlignCenter()
                    .Text(x =>
                    {
                        x.Span("הופק בתאריך: ");
                        x.Span($"{report.GeneratedAt:dd/MM/yyyy HH:mm:ss}");
                    });
            });
        });

        return Task.FromResult(document.GeneratePdf());
    }

    public Task<byte[]> GenerateProjectProfitabilityReportPdf(SimplifiedProjectProfitabilityReportDto report)
    {
        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(1.5f, Unit.Centimetre);
                page.PageColor(Colors.White);
                page.DefaultTextStyle(x => x.FontSize(11).DirectionFromRightToLeft());

                page.Header()
                    .AlignRight()
                    .Text("דוח רווחיות פרויקטים")
                    .SemiBold().FontSize(20).FontColor(Colors.Green.Darken3);

                page.Content()
                    .ContentFromRightToLeft()
                    .PaddingVertical(1, Unit.Centimetre)
                    .Column(x =>
                    {
                        x.Spacing(20);

                        x.Item().AlignRight().Text($"תקופת הדוח: {report.DateRange.StartDate:dd/MM/yyyy} עד {report.DateRange.EndDate:dd/MM/yyyy}")
                            .FontSize(12);

                        // Summary Section
                        x.Item().Background(Colors.Grey.Lighten3).Padding(10).Column(column =>
                        {
                            column.Item().AlignRight().Text("סיכום").FontSize(14).SemiBold();
                            column.Item().PaddingTop(10).Row(row =>
                            {
                                row.RelativeItem().AlignRight().Text($"סך הכנסות: ₪{report.TotalRevenue:N0}");
                                row.RelativeItem().AlignRight().Text($"סך עלויות: ₪{report.TotalCosts:N0}");
                            });
                            column.Item().PaddingTop(5).Row(row =>
                            {
                                row.RelativeItem().AlignRight().Text($"סך רווח: ₪{report.TotalProfit:N0}");
                                row.RelativeItem().AlignRight().Text($"שולי רווח כוללים: {report.OverallProfitMargin:N2}%");
                            });
                        });

                        // Project Details
                        if (report.ProjectDetails.Any())
                        {
                            x.Item().AlignRight().Text("פרטי פרויקטים").FontSize(14).SemiBold();

                            // Header Row
                            x.Item().Background(Colors.Grey.Lighten1).Padding(3).Row(row =>
                            {
                                row.RelativeItem(2.2f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text("לקוח").FontSize(10).SemiBold();
                                row.RelativeItem(2.2f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text("פרויקט").FontSize(10).SemiBold();
                                row.RelativeItem(1f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text("סטטוס").FontSize(10).SemiBold();
                                row.RelativeItem(1.4f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text("הכנסות").FontSize(10).SemiBold();
                                row.RelativeItem(1.4f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text("עלויות").FontSize(10).SemiBold();
                                row.RelativeItem(1.4f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text("רווח").FontSize(10).SemiBold();
                                row.RelativeItem(0.8f).AlignRight().Text("גביה %").FontSize(10).SemiBold();
                            });

                            // Data Rows
                            foreach (var detail in report.ProjectDetails)
                            {
                                var profitColor = detail.NetProfit >= 0 ? Colors.Green.Darken1 : Colors.Red.Darken1;

                                x.Item().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(3).Row(row =>
                                {
                                    row.RelativeItem(2.2f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text(detail.CustomerName).FontSize(9);
                                    row.RelativeItem(2.2f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text(detail.ProjectName).FontSize(9);
                                    row.RelativeItem(1f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text(detail.ProjectStatus.ToString()).FontSize(9);
                                    row.RelativeItem(1.4f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text($"₪{detail.TotalRevenue:N0}").FontSize(9);
                                    row.RelativeItem(1.4f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text($"₪{detail.TotalCosts:N0}").FontSize(9);
                                    row.RelativeItem(1.4f).BorderRight(1).BorderColor(Colors.Grey.Lighten2).PaddingRight(2).AlignRight().Text($"₪{detail.NetProfit:N0}").FontSize(9).FontColor(profitColor);
                                    row.RelativeItem(0.8f).AlignRight().Text($"{detail.PaymentCollectionRate:N2}%").FontSize(9);
                                });
                            }
                        }
                    });

                page.Footer()
                    .AlignCenter()
                    .Text(x =>
                    {
                        x.Span("הופק בתאריך: ");
                        x.Span($"{report.GeneratedAt:dd/MM/yyyy HH:mm:ss}");
                    });
            });
        });

        return Task.FromResult(document.GeneratePdf());
    }

    public Task<byte[]> GenerateCashFlowReportPdf(SimplifiedCashFlowReportDto report)
    {
        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(2, Unit.Centimetre);
                page.PageColor(Colors.White);
                page.DefaultTextStyle(x => x.FontSize(11).DirectionFromRightToLeft());

                page.Header()
                    .AlignRight()
                    .Text("דוח תזרים מזומנים")
                    .SemiBold().FontSize(20).FontColor(Colors.Teal.Darken3);

                page.Content()
                    .ContentFromRightToLeft()
                    .PaddingVertical(1, Unit.Centimetre)
                    .Column(x =>
                    {
                        x.Spacing(20);

                        x.Item().AlignRight().Text($"תקופת הדוח: {report.DateRange.StartDate:dd/MM/yyyy} עד {report.DateRange.EndDate:dd/MM/yyyy}")
                            .FontSize(12);

                        // Summary Section
                        x.Item().Background(Colors.Grey.Lighten3).Padding(10).Column(column =>
                        {
                            column.Item().AlignRight().Text("סיכום").FontSize(14).SemiBold();
                            column.Item().AlignRight().Text($"יתרת פתיחה: ₪{report.OpeningBalance:N2}");
                            column.Item().AlignRight().Text($"סך תקבולים: ₪{report.TotalInflow:N2}");
                            column.Item().AlignRight().Text($"סך תשלומים: ₪{report.TotalOutflow:N2}");
                            column.Item().AlignRight().Text($"יתרת סגירה: ₪{report.ClosingBalance:N2}");
                        });

                        // Cash Flow Details
                        if (report.CashFlowDetails.Any())
                        {
                            x.Item().AlignRight().Text("פרטי עסקאות").FontSize(14).SemiBold();

                            // Header Row
                            x.Item().Background(Colors.Grey.Lighten1).Padding(5).Row(row =>
                            {
                                row.RelativeItem(1.5f).AlignRight().Text("יתרה").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("תשלומים").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("תקבולים").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("לקוח/ספק").SemiBold();
                                row.RelativeItem(2).AlignRight().Text("תיאור").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("קטגוריה").SemiBold();
                                row.RelativeItem(1).AlignRight().Text("סוג").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("תאריך").SemiBold();
                            });

                            // Data Rows
                            foreach (var detail in report.CashFlowDetails)
                            {
                                x.Item().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Row(row =>
                                {
                                    row.RelativeItem(1.5f).AlignRight().Text($"₪{detail.RunningBalance:N2}");
                                    row.RelativeItem(1.5f).AlignRight().Text(detail.OutflowAmount > 0 ? $"₪{detail.OutflowAmount:N2}" : "-").FontColor(Colors.Red.Darken1);
                                    row.RelativeItem(1.5f).AlignRight().Text(detail.InflowAmount > 0 ? $"₪{detail.InflowAmount:N2}" : "-").FontColor(Colors.Green.Darken1);
                                    row.RelativeItem(1.5f).AlignRight().Text(detail.CustomerVendor ?? "-");
                                    row.RelativeItem(2).AlignRight().Text(detail.Description);
                                    row.RelativeItem(1.5f).AlignRight().Text(detail.Category);
                                    row.RelativeItem(1).AlignRight().Text(detail.TransactionType);
                                    row.RelativeItem(1.5f).AlignRight().Text($"{detail.Date:dd/MM/yyyy}");
                                });
                            }
                        }
                    });

                page.Footer()
                    .AlignCenter()
                    .Text(x =>
                    {
                        x.Span("הופק בתאריך: ");
                        x.Span($"{report.GeneratedAt:dd/MM/yyyy HH:mm:ss}");
                    });
            });
        });

        return Task.FromResult(document.GeneratePdf());
    }

    public Task<byte[]> GenerateAccountsReceivableReportPdf(AccountsReceivableReportDto report)
    {
        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(2, Unit.Centimetre);
                page.PageColor(Colors.White);
                page.DefaultTextStyle(x => x.FontSize(11).DirectionFromRightToLeft());

                page.Header()
                    .AlignRight()
                    .Text("דוח גיול חייבים")
                    .SemiBold().FontSize(20).FontColor(Colors.Orange.Darken3);

                page.Content()
                    .ContentFromRightToLeft()
                    .PaddingVertical(1, Unit.Centimetre)
                    .Column(x =>
                    {
                        x.Spacing(20);

                        x.Item().AlignRight().Text($"נכון לתאריך: {report.GeneratedAt:dd/MM/yyyy}")
                            .FontSize(12);

                        // Summary Section
                        x.Item().Background(Colors.Grey.Lighten3).Padding(10).Column(column =>
                        {
                            column.Item().AlignRight().Text("סיכום גיול").FontSize(14).SemiBold();
                            column.Item().AlignRight().Text($"סך חובות: ₪{report.TotalOutstanding:N2}");
                            column.Item().AlignRight().Text($"שוטף (0-30 ימים): ₪{report.Current:N2}");
                            column.Item().AlignRight().Text($"31-60 ימים: ₪{report.Days31To60:N2}");
                            column.Item().AlignRight().Text($"61-90 ימים: ₪{report.Days61To90:N2}");
                            column.Item().AlignRight().Text($"מעל 90 ימים: ₪{report.Over90Days:N2}");
                        });

                        // Receivables Details
                        if (report.ReceivableDetails.Any())
                        {
                            x.Item().AlignRight().Text("חובות לגבייה").FontSize(14).SemiBold();

                            // Header Row
                            x.Item().Background(Colors.Grey.Lighten1).Padding(5).Row(row =>
                            {
                                row.RelativeItem(1).AlignRight().Text("ימים").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text(">90").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("61-90").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("31-60").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("שוטף").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("מקורי").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("תאריך יעד").SemiBold();
                                row.RelativeItem(1.5f).AlignRight().Text("תאריך חשבונית").SemiBold();
                                row.RelativeItem(2).AlignRight().Text("פרויקט").SemiBold();
                                row.RelativeItem(2).AlignRight().Text("לקוח").SemiBold();
                            });

                            // Data Rows
                            foreach (var detail in report.ReceivableDetails)
                            {
                                var rowColor = detail.DaysOverdue > 90 ? Colors.Red.Lighten4 :
                                              detail.DaysOverdue > 60 ? Colors.Orange.Lighten4 :
                                              detail.DaysOverdue > 30 ? Colors.Yellow.Lighten4 : Colors.White;

                                x.Item().Background(rowColor).BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Row(row =>
                                {
                                    row.RelativeItem(1).AlignRight().Text(detail.DaysOverdue.ToString());
                                    row.RelativeItem(1.5f).AlignRight().Text(detail.Over90DaysAmount > 0 ? $"₪{detail.Over90DaysAmount:N2}" : "-");
                                    row.RelativeItem(1.5f).AlignRight().Text(detail.Days61To90Amount > 0 ? $"₪{detail.Days61To90Amount:N2}" : "-");
                                    row.RelativeItem(1.5f).AlignRight().Text(detail.Days31To60Amount > 0 ? $"₪{detail.Days31To60Amount:N2}" : "-");
                                    row.RelativeItem(1.5f).AlignRight().Text(detail.CurrentAmount > 0 ? $"₪{detail.CurrentAmount:N2}" : "-");
                                    row.RelativeItem(1.5f).AlignRight().Text($"₪{detail.OriginalAmount:N2}");
                                    row.RelativeItem(1.5f).AlignRight().Text($"{detail.DueDate:dd/MM/yyyy}");
                                    row.RelativeItem(1.5f).AlignRight().Text($"{detail.InvoiceDate:dd/MM/yyyy}");
                                    row.RelativeItem(2).AlignRight().Text(detail.ProjectName);
                                    row.RelativeItem(2).AlignRight().Text(detail.CustomerName);
                                });
                            }
                        }
                    });

                page.Footer()
                    .AlignCenter()
                    .Text(x =>
                    {
                        x.Span("הופק בתאריך: ");
                        x.Span($"{report.GeneratedAt:dd/MM/yyyy HH:mm:ss}");
                    });
            });
        });

        return Task.FromResult(document.GeneratePdf());
    }
}