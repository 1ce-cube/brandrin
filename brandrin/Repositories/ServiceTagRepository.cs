using Microsoft.EntityFrameworkCore;
using brandrin.Data;
using brandrin.Models;

namespace brandrin.Repositories;

public class ServiceTagRepository : IServiceTagRepository
{
    private readonly ApplicationDbContext _context;

    public ServiceTagRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<BaseServiceTag>> GetAllBaseTagsAsync()
    {
        return await _context.BaseServiceTags
            .Include(b => b.ChildTags.OrderBy(c => c.SortOrder))
            .OrderBy(b => b.SortOrder)
            .ToListAsync();
    }

    public async Task<BaseServiceTag?> GetBaseTagByIdAsync(string id)
    {
        return await _context.BaseServiceTags
            .Include(b => b.ChildTags.OrderBy(c => c.SortOrder))
            .FirstOrDefaultAsync(b => b.Id == id);
    }

    public async Task<IEnumerable<ChildServiceTag>> GetChildTagsByBaseTagIdAsync(string baseTagId)
    {
        return await _context.ChildServiceTags
            .Where(c => c.BaseServiceTagId == baseTagId)
            .OrderBy(c => c.SortOrder)
            .ToListAsync();
    }

    public async Task<IEnumerable<ChildServiceTag>> GetAllChildTagsAsync()
    {
        return await _context.ChildServiceTags
            .Include(c => c.BaseServiceTag)
            .OrderBy(c => c.SortOrder)
            .ToListAsync();
    }

    public async Task<ChildServiceTag?> GetChildTagByIdAsync(string id)
    {
        return await _context.ChildServiceTags
            .Include(c => c.BaseServiceTag)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<ServiceServiceTag?> GetServiceTagByServiceIdAsync(string serviceId)
    {
        return await _context.ServiceServiceTags
            .Include(s => s.BaseServiceTag)
            .Include(s => s.ChildServiceTag)
                .ThenInclude(c => c!.BaseServiceTag)
            .FirstOrDefaultAsync(s => s.ServiceId == serviceId);
    }

    public async Task SetServiceTagAsync(string serviceId, string? baseTagId, string? childTagId)
    {
        // Validation: Should have either baseTagId or childTagId, but not both
        if (baseTagId != null && childTagId != null)
        {
            throw new InvalidOperationException("A service cannot be assigned to both a base tag and a child tag.");
        }

        var existingTag = await _context.ServiceServiceTags
            .FirstOrDefaultAsync(s => s.ServiceId == serviceId);

        if (existingTag != null)
        {
            if (baseTagId == null && childTagId == null)
            {
                // Remove existing tag
                _context.ServiceServiceTags.Remove(existingTag);
            }
            else
            {
                // Update existing tag
                existingTag.BaseServiceTagId = baseTagId;
                existingTag.ChildServiceTagId = childTagId;
            }
        }
        else if (baseTagId != null || childTagId != null)
        {
            // Add new tag
            var newTag = new ServiceServiceTag
            {
                Id = Guid.NewGuid().ToString(),
                ServiceId = serviceId,
                BaseServiceTagId = baseTagId,
                ChildServiceTagId = childTagId,
                CreatedAt = DateTime.UtcNow
            };
            await _context.ServiceServiceTags.AddAsync(newTag);
        }

        await _context.SaveChangesAsync();
    }

    public async Task RemoveServiceTagAsync(string serviceId)
    {
        var tag = await _context.ServiceServiceTags
            .FirstOrDefaultAsync(s => s.ServiceId == serviceId);

        if (tag != null)
        {
            _context.ServiceServiceTags.Remove(tag);
            await _context.SaveChangesAsync();
        }
    }
}


