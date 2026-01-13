using brandrin.Models;

namespace brandrin.Repositories;

/// <summary>
/// Repository for Service Tags.
/// NOTE: BaseServiceTags and ChildServiceTags are READ-ONLY reference data.
/// They are populated via SQL scripts and used for menu display and service categorization.
/// Only ServiceServiceTags (junction table) can be written to when saving services.
/// </summary>
public interface IServiceTagRepository
{
    // Read-only methods for BaseServiceTags (reference data)
    Task<IEnumerable<BaseServiceTag>> GetAllBaseTagsAsync();
    Task<BaseServiceTag?> GetBaseTagByIdAsync(string id);
    
    // Read-only methods for ChildServiceTags (reference data)
    Task<IEnumerable<ChildServiceTag>> GetChildTagsByBaseTagIdAsync(string baseTagId);
    Task<IEnumerable<ChildServiceTag>> GetAllChildTagsAsync();
    Task<ChildServiceTag?> GetChildTagByIdAsync(string id);
    
    // Read methods for ServiceServiceTags (junction table - one tag per service)
    Task<ServiceServiceTag?> GetServiceTagByServiceIdAsync(string serviceId);
    
    // Write methods for ServiceServiceTags (only table we write to - one tag per service)
    // Can assign either BaseServiceTagId (when no child tags) or ChildServiceTagId (when child tags exist)
    Task SetServiceTagAsync(string serviceId, string? baseTagId, string? childTagId);
    Task RemoveServiceTagAsync(string serviceId);
}

