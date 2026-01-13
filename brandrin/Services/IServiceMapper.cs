using brandrin.Models;
using brandrin.Models.DTOs;

namespace brandrin.Services;

public interface IServiceMapper
{
    ServiceConfigDto ToDto(Service service);
    Service ToEntity(ServiceConfigDto dto, string? id = null);
}




