using brandrin.Models.DTOs;
using brandrin.Repositories;

namespace brandrin.Services;

public class ServiceTagService : IServiceTagService
{
    private readonly IServiceTagRepository _repository;
    private readonly IServiceRepository _serviceRepository;

    public ServiceTagService(IServiceTagRepository repository, IServiceRepository serviceRepository)
    {
        _repository = repository;
        _serviceRepository = serviceRepository;
    }

    public async Task<IEnumerable<BaseServiceTagDto>> GetAllBaseTagsAsync()
    {
        var baseTags = await _repository.GetAllBaseTagsAsync();
        return baseTags.Select(b => new BaseServiceTagDto
        {
            Id = b.Id,
            Name = b.Name,
            Slug = b.Slug,
            SortOrder = b.SortOrder,
            ChildTags = b.ChildTags.Select(c => new ChildServiceTagDto
            {
                Id = c.Id,
                BaseServiceTagId = c.BaseServiceTagId,
                Name = c.Name,
                Slug = c.Slug,
                SortOrder = c.SortOrder
            }).ToList()
        });
    }

    public async Task<BaseServiceTagDto?> GetBaseTagByIdAsync(string id)
    {
        var baseTag = await _repository.GetBaseTagByIdAsync(id);
        if (baseTag == null) return null;

        return new BaseServiceTagDto
        {
            Id = baseTag.Id,
            Name = baseTag.Name,
            Slug = baseTag.Slug,
            SortOrder = baseTag.SortOrder,
            ChildTags = baseTag.ChildTags.Select(c => new ChildServiceTagDto
            {
                Id = c.Id,
                BaseServiceTagId = c.BaseServiceTagId,
                Name = c.Name,
                Slug = c.Slug,
                SortOrder = c.SortOrder
            }).ToList()
        };
    }

    public async Task<IEnumerable<ChildServiceTagDto>> GetChildTagsByBaseTagIdAsync(string baseTagId)
    {
        var childTags = await _repository.GetChildTagsByBaseTagIdAsync(baseTagId);
        return childTags.Select(c => new ChildServiceTagDto
        {
            Id = c.Id,
            BaseServiceTagId = c.BaseServiceTagId,
            Name = c.Name,
            Slug = c.Slug,
            SortOrder = c.SortOrder
        });
    }

    public async Task<IEnumerable<ChildServiceTagDto>> GetAllChildTagsAsync()
    {
        var childTags = await _repository.GetAllChildTagsAsync();
        return childTags.Select(c => new ChildServiceTagDto
        {
            Id = c.Id,
            BaseServiceTagId = c.BaseServiceTagId,
            Name = c.Name,
            Slug = c.Slug,
            SortOrder = c.SortOrder
        });
    }

    public async Task<IEnumerable<MenuBaseTagDto>> GetMenuDataAsync()
    {
        // Get all base tags with their child tags
        var baseTags = await _repository.GetAllBaseTagsAsync();
        
        // Get all services with their tags
        var services = await _serviceRepository.GetAllAsync();
        
        // Group services by their child tag
        var servicesByChildTag = services
            .Where(s => s.ServiceTag != null && s.ServiceTag.ChildServiceTag != null)
            .GroupBy(s => s.ServiceTag!.ChildServiceTag!.Id)
            .ToDictionary(g => g.Key, g => g.ToList());
        
        // Group services by their base tag (when no child tag)
        var servicesByBaseTag = services
            .Where(s => s.ServiceTag != null && 
                       s.ServiceTag.BaseServiceTag != null && 
                       (s.ServiceTag.ChildServiceTag == null || string.IsNullOrEmpty(s.ServiceTag.ChildServiceTagId)))
            .GroupBy(s => s.ServiceTag!.BaseServiceTag!.Id)
            .ToDictionary(g => g.Key, g => g.ToList());
        
        // Build menu structure - include ALL base tags and ALL child tags, even if they have no services
        var menuData = baseTags
            .OrderBy(b => b.SortOrder)
            .Select(baseTag => new MenuBaseTagDto
            {
                Id = baseTag.Id,
                Name = baseTag.Name,
                Slug = baseTag.Slug,
                SortOrder = baseTag.SortOrder,
                ChildTags = baseTag.ChildTags
                    .OrderBy(c => c.SortOrder)
                    .Select(childTag => new MenuChildTagDto
                    {
                        Id = childTag.Id,
                        Name = childTag.Name,
                        Slug = childTag.Slug,
                        SortOrder = childTag.SortOrder,
                        Services = servicesByChildTag.ContainsKey(childTag.Id)
                            ? servicesByChildTag[childTag.Id]
                                .Select(s => new MenuServiceDto
                                {
                                    Id = s.Id,
                                    Name = s.Name,
                                    Slug = s.Slug
                                })
                                .OrderBy(s => s.Name)
                                .ToList()
                            : new List<MenuServiceDto>() // Empty list if no services
                    })
                    .ToList(), // Include all child tags, even if they have no services
                // Services directly under base tag (when no child tags exist)
                Services = baseTag.ChildTags.Count == 0 && servicesByBaseTag.ContainsKey(baseTag.Id)
                    ? servicesByBaseTag[baseTag.Id]
                        .Select(s => new MenuServiceDto
                        {
                            Id = s.Id,
                            Name = s.Name,
                            Slug = s.Slug
                        })
                        .OrderBy(s => s.Name)
                        .ToList()
                    : new List<MenuServiceDto>()
            })
            .ToList(); // Include all base tags, even if they have no child tags with services
        
        return menuData;
    }
}


