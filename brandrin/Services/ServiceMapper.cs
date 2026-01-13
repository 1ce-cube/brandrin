using brandrin.Models;
using brandrin.Models.DTOs;

namespace brandrin.Services;

public class ServiceMapper : IServiceMapper
{
    public ServiceConfigDto ToDto(Service service)
    {
        return new ServiceConfigDto
        {
            Id = service.Id,
            Name = service.Name,
            Slug = service.Slug,
            BaseServiceTagId = service.ServiceTag?.BaseServiceTagId,
            ChildServiceTagId = service.ServiceTag?.ChildServiceTagId,
            Hero = new ServiceHeroDto
            {
                Header = service.Hero?.Header ?? string.Empty,
                Paragraph = service.Hero?.Paragraph ?? string.Empty,
                BadgeText = service.Hero?.BadgeText ?? string.Empty
            },
            About = new ServiceAboutDto
            {
                Header = service.About?.Header ?? string.Empty,
                Paragraph = service.About?.Paragraph ?? string.Empty,
                Image1 = service.About?.Image1 ?? string.Empty,
                Image2 = service.About?.Image2 ?? string.Empty,
                ListItems = service.About?.ListItems
                    .OrderBy(li => li.SortOrder)
                    .Select(li => li.ItemText)
                    .ToList() ?? new List<string>()
            },
            Portfolio = new ServicePortfolioDto
            {
                Images = service.Portfolio?.Images
                    .OrderBy(img => img.SortOrder)
                    .Select(img => new PortfolioImageDto
                    {
                        ImageUrl = img.ImageUrl,
                        Name = img.Name
                    })
                    .ToList() ?? new List<PortfolioImageDto>()
            },
            WhyChoose = new ServiceWhyChooseDto
            {
                Header = service.WhyChoose?.Header ?? string.Empty,
                Paragraph = service.WhyChoose?.Paragraph ?? string.Empty,
                Features = service.WhyChoose?.Features
                    .OrderBy(f => f.SortOrder)
                    .Select(f => new ServiceWhyChooseFeatureDto
                    {
                        Icon = f.Icon,
                        Title = f.Title,
                        Description = f.Description
                    })
                    .ToList() ?? new List<ServiceWhyChooseFeatureDto>()
            },
            Awards = new ServiceAwardsDto
            {
                Industries = service.Awards?.Industries
                    .OrderBy(i => i.SortOrder)
                    .Select(i => new ServiceAwardIndustryDto
                    {
                        Icon = i.Icon,
                        Name = i.Name
                    })
                    .ToList() ?? new List<ServiceAwardIndustryDto>()
            }
        };
    }

    public Service ToEntity(ServiceConfigDto dto, string? id = null)
    {
        var serviceId = id ?? dto.Id ?? Guid.NewGuid().ToString();
        var now = DateTime.UtcNow;

        // Generate IDs first
        var heroId = Guid.NewGuid().ToString();
        var aboutId = Guid.NewGuid().ToString();
        var portfolioId = Guid.NewGuid().ToString();
        var whyChooseId = Guid.NewGuid().ToString();
        var awardsId = Guid.NewGuid().ToString();

        var service = new Service
        {
            Id = serviceId,
            Name = dto.Name,
            Slug = dto.Slug,
            CreatedAt = now,
            UpdatedAt = now
        };

        // Map Hero
        service.Hero = new ServiceHero
        {
            Id = heroId,
            ServiceId = serviceId,
            Header = dto.Hero?.Header ?? string.Empty,
            Paragraph = dto.Hero?.Paragraph ?? string.Empty,
            BadgeText = dto.Hero?.BadgeText ?? string.Empty
        };

        // Map About
        service.About = new ServiceAbout
        {
            Id = aboutId,
            ServiceId = serviceId,
            Header = dto.About?.Header ?? string.Empty,
            Paragraph = dto.About?.Paragraph ?? string.Empty,
            Image1 = dto.About?.Image1 ?? string.Empty,
            Image2 = dto.About?.Image2 ?? string.Empty,
            ListItems = dto.About?.ListItems
                .Select((item, index) => new ServiceAboutListItem
                {
                    Id = Guid.NewGuid().ToString(),
                    ServiceAboutId = aboutId,
                    ItemText = item,
                    SortOrder = index
                })
                .ToList() ?? new List<ServiceAboutListItem>()
        };

        // Map Portfolio
        service.Portfolio = new ServicePortfolio
        {
            Id = portfolioId,
            ServiceId = serviceId,
            Images = dto.Portfolio?.Images
                .Select((img, index) => new ServicePortfolioImage
                {
                    Id = Guid.NewGuid().ToString(),
                    ServicePortfolioId = portfolioId,
                    ImageUrl = img.ImageUrl,
                    Name = img.Name,
                    SortOrder = index
                })
                .ToList() ?? new List<ServicePortfolioImage>()
        };

        // Map WhyChoose
        service.WhyChoose = new ServiceWhyChoose
        {
            Id = whyChooseId,
            ServiceId = serviceId,
            Header = dto.WhyChoose?.Header ?? string.Empty,
            Paragraph = dto.WhyChoose?.Paragraph ?? string.Empty,
            Features = dto.WhyChoose?.Features
                .Select((feature, index) => new ServiceWhyChooseFeature
                {
                    Id = Guid.NewGuid().ToString(),
                    ServiceWhyChooseId = whyChooseId,
                    Icon = feature.Icon,
                    Title = feature.Title,
                    Description = feature.Description,
                    SortOrder = index
                })
                .ToList() ?? new List<ServiceWhyChooseFeature>()
        };

        // Map Awards
        service.Awards = new ServiceAwards
        {
            Id = awardsId,
            ServiceId = serviceId,
            Industries = dto.Awards?.Industries
                .Select((industry, index) => new ServiceAwardIndustry
                {
                    Id = Guid.NewGuid().ToString(),
                    ServiceAwardsId = awardsId,
                    Icon = industry.Icon,
                    Name = industry.Name,
                    SortOrder = index
                })
                .ToList() ?? new List<ServiceAwardIndustry>()
        };

        return service;
    }
}

