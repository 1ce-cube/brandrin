using Microsoft.AspNetCore.Mvc;
using brandrin.Models.DTOs;
using brandrin.Services;
using Microsoft.AspNetCore.Authorization;

namespace brandrin.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ServicesController : ControllerBase
{
    private readonly IServiceManagementService _service;

    public ServicesController(IServiceManagementService service)
    {
        _service = service;
    }

    /// <summary>
    /// Get all services
    /// </summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<ServicesResponse>> GetAllServices()
    {
        var services = await _service.GetAllServicesAsync();
        return Ok(new ServicesResponse { Services = services.ToList() });
    }

    /// <summary>
    /// Get a service by ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ServiceConfigDto>> GetServiceById(string id)
    {
        var service = await _service.GetServiceByIdAsync(id);
        if (service == null)
        {
            return NotFound(new { message = $"Service with id '{id}' not found." });
        }
        return Ok(service);
    }

    /// <summary>
    /// Get a service by slug
    /// </summary>
    [HttpGet("slug/{slug}")]
    [AllowAnonymous]
    public async Task<ActionResult<ServiceConfigDto>> GetServiceBySlug(string slug)
    {
        var service = await _service.GetServiceBySlugAsync(slug);
        if (service == null)
        {
            return NotFound(new { message = $"Service with slug '{slug}' not found." });
        }
        return Ok(service);
    }

    /// <summary>
    /// Create a new service
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ServiceConfigDto>> CreateService([FromBody] ServiceConfigDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var created = await _service.CreateServiceAsync(dto);
            return CreatedAtAction(nameof(GetServiceById), new { id = created.Id }, created);
        }
        catch (Exception ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Update an existing service
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ServiceConfigDto>> UpdateService(string id, [FromBody] ServiceConfigDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var updated = await _service.UpdateServiceAsync(id, dto);
            return Ok(updated);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Delete a service
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteService(string id)
    {
        var deleted = await _service.DeleteServiceAsync(id);
        if (!deleted)
        {
            return NotFound(new { message = $"Service with id '{id}' not found." });
        }
        return NoContent();
    }
}

public class ServicesResponse
{
    public List<ServiceConfigDto> Services { get; set; } = new();
}



