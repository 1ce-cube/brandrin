namespace brandrin.Models.DTOs;

public class ServiceConfigDto
{
    public string? Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? BaseServiceTagId { get; set; } // Selected base tag ID (when no child tags exist)
    public string? ChildServiceTagId { get; set; } // Selected child tag ID (when child tags exist)
    public ServiceHeroDto Hero { get; set; } = new();
    public ServiceAboutDto About { get; set; } = new();
    public ServicePortfolioDto Portfolio { get; set; } = new();
    public ServiceWhyChooseDto WhyChoose { get; set; } = new();
    public ServiceAwardsDto Awards { get; set; } = new();
}

public class ServiceHeroDto
{
    public string Header { get; set; } = string.Empty;
    public string Paragraph { get; set; } = string.Empty;
    public string BadgeText { get; set; } = string.Empty;
}

public class ServiceAboutDto
{
    public string Header { get; set; } = string.Empty;
    public string Paragraph { get; set; } = string.Empty;
    public string Image1 { get; set; } = string.Empty;
    public string Image2 { get; set; } = string.Empty;
    public List<string> ListItems { get; set; } = new();
}

public class ServicePortfolioDto
{
    public List<PortfolioImageDto> Images { get; set; } = new();
}

public class PortfolioImageDto
{
    public string ImageUrl { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
}

public class ServiceWhyChooseDto
{
    public string Header { get; set; } = string.Empty;
    public string Paragraph { get; set; } = string.Empty;
    public List<ServiceWhyChooseFeatureDto> Features { get; set; } = new();
}

public class ServiceWhyChooseFeatureDto
{
    public string Icon { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class ServiceAwardsDto
{
    public List<ServiceAwardIndustryDto> Industries { get; set; } = new();
}

public class ServiceAwardIndustryDto
{
    public string Icon { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
}



