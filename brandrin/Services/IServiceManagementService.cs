using brandrin.Models.DTOs;

namespace brandrin.Services;

public interface IServiceManagementService
{
    Task<IEnumerable<ServiceConfigDto>> GetAllServicesAsync();
    Task<ServiceConfigDto?> GetServiceByIdAsync(string id);
    Task<ServiceConfigDto?> GetServiceBySlugAsync(string slug);
    Task<ServiceConfigDto> CreateServiceAsync(ServiceConfigDto dto);
    Task<ServiceConfigDto> UpdateServiceAsync(string id, ServiceConfigDto dto);
    Task<bool> DeleteServiceAsync(string id);
}



