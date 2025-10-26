namespace CustomerProjectManagement.Application.DTOs;

public class BillingTypeDefinitionDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal DefaultPrice { get; set; }
    public decimal DefaultMonthlyCost { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class CreateBillingTypeDefinitionDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal DefaultPrice { get; set; }
    public decimal DefaultMonthlyCost { get; set; }
    public bool IsActive { get; set; } = true;
}

public class UpdateBillingTypeDefinitionDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal DefaultPrice { get; set; }
    public decimal DefaultMonthlyCost { get; set; }
    public bool IsActive { get; set; }
}

public class BillingTypeDefinitionFilterDto
{
    public string? SearchTerm { get; set; }
    public bool? IsActive { get; set; }
}