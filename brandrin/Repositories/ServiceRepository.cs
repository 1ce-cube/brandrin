using Microsoft.EntityFrameworkCore;
using brandrin.Data;
using brandrin.Models;

namespace brandrin.Repositories;

public class ServiceRepository : IServiceRepository
{
    private readonly ApplicationDbContext _context;

    public ServiceRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Service>> GetAllAsync()
    {
        return await _context.Services
            .Include(s => s.Hero)
            .Include(s => s.About)
                .ThenInclude(a => a.ListItems.OrderBy(li => li.SortOrder))
            .Include(s => s.Portfolio)
                .ThenInclude(p => p.Images.OrderBy(img => img.SortOrder))
            .Include(s => s.WhyChoose)
                .ThenInclude(w => w.Features.OrderBy(f => f.SortOrder))
            .Include(s => s.Awards)
                .ThenInclude(a => a.Industries.OrderBy(i => i.SortOrder))
            .Include(s => s.ServiceTag)
                .ThenInclude(st => st!.BaseServiceTag)
            .Include(s => s.ServiceTag)
                .ThenInclude(st => st!.ChildServiceTag)
                    .ThenInclude(c => c!.BaseServiceTag)
            .OrderBy(s => s.CreatedAt)
            .ToListAsync();
    }

    public async Task<Service?> GetByIdAsync(string id)
    {
        return await _context.Services
            .Include(s => s.Hero)
            .Include(s => s.About)
                .ThenInclude(a => a.ListItems.OrderBy(li => li.SortOrder))
            .Include(s => s.Portfolio)
                .ThenInclude(p => p.Images.OrderBy(img => img.SortOrder))
            .Include(s => s.WhyChoose)
                .ThenInclude(w => w.Features.OrderBy(f => f.SortOrder))
            .Include(s => s.Awards)
                .ThenInclude(a => a.Industries.OrderBy(i => i.SortOrder))
            .Include(s => s.ServiceTag)
                .ThenInclude(st => st!.BaseServiceTag)
            .Include(s => s.ServiceTag)
                .ThenInclude(st => st!.ChildServiceTag)
                    .ThenInclude(c => c!.BaseServiceTag)
            .FirstOrDefaultAsync(s => s.Id == id);
    }

    public async Task<Service?> GetBySlugAsync(string slug)
    {
        return await _context.Services
            .Include(s => s.Hero)
            .Include(s => s.About)
                .ThenInclude(a => a.ListItems.OrderBy(li => li.SortOrder))
            .Include(s => s.Portfolio)
                .ThenInclude(p => p.Images.OrderBy(img => img.SortOrder))
            .Include(s => s.WhyChoose)
                .ThenInclude(w => w.Features.OrderBy(f => f.SortOrder))
            .Include(s => s.Awards)
                .ThenInclude(a => a.Industries.OrderBy(i => i.SortOrder))
            .Include(s => s.ServiceTag)
                .ThenInclude(st => st!.BaseServiceTag)
            .Include(s => s.ServiceTag)
                .ThenInclude(st => st!.ChildServiceTag)
                    .ThenInclude(c => c!.BaseServiceTag)
            .FirstOrDefaultAsync(s => s.Slug == slug);
    }

    public async Task<Service> CreateAsync(Service service)
    {
        service.Id = Guid.NewGuid().ToString();
        service.CreatedAt = DateTime.UtcNow;
        service.UpdatedAt = DateTime.UtcNow;

        _context.Services.Add(service);
        await _context.SaveChangesAsync();
        return service;
    }

    public async Task<Service> UpdateAsync(Service service)
    {
        service.UpdatedAt = DateTime.UtcNow;
        _context.Services.Update(service);
        await _context.SaveChangesAsync();
        return service;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var service = await _context.Services.FindAsync(id);
        if (service == null)
            return false;

        _context.Services.Remove(service);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ExistsAsync(string id)
    {
        return await _context.Services.AnyAsync(s => s.Id == id);
    }

    public async Task<bool> SlugExistsAsync(string slug, string? excludeId = null)
    {
        if (excludeId != null)
        {
            return await _context.Services.AnyAsync(s => s.Slug == slug && s.Id != excludeId);
        }
        return await _context.Services.AnyAsync(s => s.Slug == slug);
    }
}



