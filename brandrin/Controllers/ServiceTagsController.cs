using Microsoft.AspNetCore.Mvc;
using brandrin.Models.DTOs;
using brandrin.Services;

namespace brandrin.Controllers;

/// <summary>
/// Controller for Service Tags API.
/// NOTE: BaseServiceTags and ChildServiceTags are READ-ONLY reference data.
/// They are populated via SQL scripts (16_InsertBaseServiceTagsAndChildTags.sql).
/// These endpoints are used for:
/// - Service creation/editing: to select which child tags apply to a service
/// - Menu display: to show the menu structure based on base tags and their children
/// Only ServiceServiceTags (junction table) is written when saving services via the ServicesController.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class ServiceTagsController : ControllerBase
{
    private readonly IServiceTagService _service;

    public ServiceTagsController(IServiceTagService service)
    {
        _service = service;
    }

    /// <summary>
    /// Get all base service tags with their child tags (READ-ONLY reference data)
    /// Used for menu display and service tag selection
    /// </summary>
    [HttpGet("base")]
    public async Task<ActionResult<IEnumerable<BaseServiceTagDto>>> GetAllBaseTags()
    {
        var tags = await _service.GetAllBaseTagsAsync();
        return Ok(tags);
    }

    /// <summary>
    /// Get all child tags for a base tag (READ-ONLY reference data)
    /// Used when a base tag is selected to show available child tags
    /// </summary>
    [HttpGet("base/{baseTagId}/children")]
    public async Task<ActionResult<IEnumerable<ChildServiceTagDto>>> GetChildTagsByBaseTag(string baseTagId)
    {
        var tags = await _service.GetChildTagsByBaseTagIdAsync(baseTagId);
        return Ok(tags);
    }

    /// <summary>
    /// Get menu data with services grouped by base tags and child tags
    /// Used for rendering the main navigation menu
    /// </summary>
    [HttpGet("menu")]
    public async Task<ActionResult<IEnumerable<MenuBaseTagDto>>> GetMenuData()
    {
        var menuData = await _service.GetMenuDataAsync();
        return Ok(menuData);
    }
}

