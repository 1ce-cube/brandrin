using brandrin.Models;
using brandrin.Models.DTOs;
using brandrin.Repositories;

namespace brandrin.Services;

public class ServiceManagementService : IServiceManagementService
{
    private readonly IServiceRepository _repository;
    private readonly IServiceMapper _mapper;
    private readonly IServiceTagRepository _tagRepository;

    public ServiceManagementService(IServiceRepository repository, IServiceMapper mapper, IServiceTagRepository tagRepository)
    {
        _repository = repository;
        _mapper = mapper;
        _tagRepository = tagRepository;
    }

    public async Task<IEnumerable<ServiceConfigDto>> GetAllServicesAsync()
    {
        var services = await _repository.GetAllAsync();
        return services.Select(_mapper.ToDto);
    }

    public async Task<ServiceConfigDto?> GetServiceByIdAsync(string id)
    {
        var service = await _repository.GetByIdAsync(id);
        return service == null ? null : _mapper.ToDto(service);
    }

    public async Task<ServiceConfigDto?> GetServiceBySlugAsync(string slug)
    {
        var service = await _repository.GetBySlugAsync(slug);
        return service == null ? null : _mapper.ToDto(service);
    }

    public async Task<ServiceConfigDto> CreateServiceAsync(ServiceConfigDto dto)
    {
        // Validate slug uniqueness
        if (await _repository.SlugExistsAsync(dto.Slug))
        {
            throw new InvalidOperationException($"A service with slug '{dto.Slug}' already exists.");
        }

        var service = _mapper.ToEntity(dto);
        var created = await _repository.CreateAsync(service);
        
        // Link service to selected base tag or child tag via ServiceServiceTags junction table
        // NOTE: BaseServiceTags and ChildServiceTags are read-only reference data
        // We only write to ServiceServiceTags to link service to either a base tag (when no child tags) or a child tag
        if (!string.IsNullOrEmpty(dto.BaseServiceTagId) || !string.IsNullOrEmpty(dto.ChildServiceTagId))
        {
            await _tagRepository.SetServiceTagAsync(created.Id, dto.BaseServiceTagId, dto.ChildServiceTagId);
        }
        
        // Reload to get tags
        var serviceWithTags = await _repository.GetByIdAsync(created.Id);
        return serviceWithTags != null ? _mapper.ToDto(serviceWithTags) : _mapper.ToDto(created);
    }

    public async Task<ServiceConfigDto> UpdateServiceAsync(string id, ServiceConfigDto dto)
    {
        // Check if service exists
        if (!await _repository.ExistsAsync(id))
        {
            throw new KeyNotFoundException($"Service with id '{id}' not found.");
        }

        // Validate slug uniqueness (excluding current service)
        if (await _repository.SlugExistsAsync(dto.Slug, id))
        {
            throw new InvalidOperationException($"A service with slug '{dto.Slug}' already exists.");
        }

        // Get existing service to preserve relationships
        var existingService = await _repository.GetByIdAsync(id);
        if (existingService == null)
        {
            throw new KeyNotFoundException($"Service with id '{id}' not found.");
        }

        // Update main service properties
        existingService.Name = dto.Name;
        existingService.Slug = dto.Slug;
        existingService.UpdatedAt = DateTime.UtcNow;

        // Update Hero
        if (existingService.Hero != null)
        {
            existingService.Hero.Header = dto.Hero?.Header ?? string.Empty;
            existingService.Hero.Paragraph = dto.Hero?.Paragraph ?? string.Empty;
            existingService.Hero.BadgeText = dto.Hero?.BadgeText ?? string.Empty;
        }
        else
        {
            existingService.Hero = new ServiceHero
            {
                Id = Guid.NewGuid().ToString(),
                ServiceId = existingService.Id,
                Header = dto.Hero?.Header ?? string.Empty,
                Paragraph = dto.Hero?.Paragraph ?? string.Empty,
                BadgeText = dto.Hero?.BadgeText ?? string.Empty
            };
        }

        // Update About
        if (existingService.About != null)
        {
            existingService.About.Header = dto.About?.Header ?? string.Empty;
            existingService.About.Paragraph = dto.About?.Paragraph ?? string.Empty;
            existingService.About.Image1 = dto.About?.Image1 ?? string.Empty;
            existingService.About.Image2 = dto.About?.Image2 ?? string.Empty;

            // Remove old list items
            existingService.About.ListItems.Clear();

            // Add new list items
            if (dto.About?.ListItems != null)
            {
                for (int i = 0; i < dto.About.ListItems.Count; i++)
                {
                    existingService.About.ListItems.Add(new ServiceAboutListItem
                    {
                        Id = Guid.NewGuid().ToString(),
                        ServiceAboutId = existingService.About.Id,
                        ItemText = dto.About.ListItems[i],
                        SortOrder = i
                    });
                }
            }
        }
        else
        {
            var aboutId = Guid.NewGuid().ToString();
            existingService.About = new ServiceAbout
            {
                Id = aboutId,
                ServiceId = existingService.Id,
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
        }

        // Update Portfolio
        if (existingService.Portfolio != null)
        {
            // Remove old images
            existingService.Portfolio.Images.Clear();

            // Add new images
            if (dto.Portfolio?.Images != null)
            {
                for (int i = 0; i < dto.Portfolio.Images.Count; i++)
                {
                    existingService.Portfolio.Images.Add(new ServicePortfolioImage
                    {
                        Id = Guid.NewGuid().ToString(),
                        ServicePortfolioId = existingService.Portfolio.Id,
                        ImageUrl = dto.Portfolio.Images[i].ImageUrl,
                        Name = dto.Portfolio.Images[i].Name,
                        SortOrder = i
                    });
                }
            }
        }
        else
        {
            var portfolioId = Guid.NewGuid().ToString();
            existingService.Portfolio = new ServicePortfolio
            {
                Id = portfolioId,
                ServiceId = existingService.Id,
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
        }

        // Update WhyChoose
        if (existingService.WhyChoose != null)
        {
            existingService.WhyChoose.Header = dto.WhyChoose?.Header ?? string.Empty;
            existingService.WhyChoose.Paragraph = dto.WhyChoose?.Paragraph ?? string.Empty;

            // Remove old features
            existingService.WhyChoose.Features.Clear();

            // Add new features
            if (dto.WhyChoose?.Features != null)
            {
                for (int i = 0; i < dto.WhyChoose.Features.Count; i++)
                {
                    var feature = dto.WhyChoose.Features[i];
                    existingService.WhyChoose.Features.Add(new ServiceWhyChooseFeature
                    {
                        Id = Guid.NewGuid().ToString(),
                        ServiceWhyChooseId = existingService.WhyChoose.Id,
                        Icon = feature.Icon,
                        Title = feature.Title,
                        Description = feature.Description,
                        SortOrder = i
                    });
                }
            }
        }
        else
        {
            var whyChooseId = Guid.NewGuid().ToString();
            existingService.WhyChoose = new ServiceWhyChoose
            {
                Id = whyChooseId,
                ServiceId = existingService.Id,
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
        }

        // Update Awards
        if (existingService.Awards != null)
        {
            // Remove old industries
            existingService.Awards.Industries.Clear();

            // Add new industries
            if (dto.Awards?.Industries != null)
            {
                for (int i = 0; i < dto.Awards.Industries.Count; i++)
                {
                    var industry = dto.Awards.Industries[i];
                    existingService.Awards.Industries.Add(new ServiceAwardIndustry
                    {
                        Id = Guid.NewGuid().ToString(),
                        ServiceAwardsId = existingService.Awards.Id,
                        Icon = industry.Icon,
                        Name = industry.Name,
                        SortOrder = i
                    });
                }
            }
        }
        else
        {
            var awardsId = Guid.NewGuid().ToString();
            existingService.Awards = new ServiceAwards
            {
                Id = awardsId,
                ServiceId = existingService.Id,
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
        }

        var updated = await _repository.UpdateAsync(existingService);
        
        // Update service-to-tag link via ServiceServiceTags junction table
        // NOTE: BaseServiceTags and ChildServiceTags are read-only reference data
        // We only write to ServiceServiceTags to link service to either a base tag (when no child tags) or a child tag
        await _tagRepository.SetServiceTagAsync(id, dto.BaseServiceTagId, dto.ChildServiceTagId);
        
        // Reload to get tags
        var serviceWithTags = await _repository.GetByIdAsync(id);
        return serviceWithTags != null ? _mapper.ToDto(serviceWithTags) : _mapper.ToDto(updated);
    }

    public async Task<bool> DeleteServiceAsync(string id)
    {
        return await _repository.DeleteAsync(id);
    }
}

