using brandrin.Models;

namespace brandrin.Repositories;

public interface IServiceRepository
{
    Task<IEnumerable<Service>> GetAllAsync();
    Task<Service?> GetByIdAsync(string id);
    Task<Service?> GetBySlugAsync(string slug);
    Task<Service> CreateAsync(Service service);
    Task<Service> UpdateAsync(Service service);
    Task<bool> DeleteAsync(string id);
    Task<bool> ExistsAsync(string id);
    Task<bool> SlugExistsAsync(string slug, string? excludeId = null);
}



