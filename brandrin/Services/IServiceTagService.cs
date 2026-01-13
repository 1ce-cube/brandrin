using brandrin.Models.DTOs;

namespace brandrin.Services;

/// <summary>
/// Service for retrieving Service Tags.
/// NOTE: BaseServiceTags and ChildServiceTags are READ-ONLY reference data.
/// They are used for:
/// 1. Service creation/editing - to select which child tags apply to a service
/// 2. Menu display - to show the menu structure based on base tags and their children
/// Only ServiceServiceTags (junction table) is written when saving services.
/// </summary>
public interface IServiceTagService
{
    Task<IEnumerable<BaseServiceTagDto>> GetAllBaseTagsAsync();
    Task<BaseServiceTagDto?> GetBaseTagByIdAsync(string id);
    Task<IEnumerable<ChildServiceTagDto>> GetChildTagsByBaseTagIdAsync(string baseTagId);
    Task<IEnumerable<ChildServiceTagDto>> GetAllChildTagsAsync();
    Task<IEnumerable<MenuBaseTagDto>> GetMenuDataAsync();
}

