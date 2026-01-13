using brandrin.Models;
using brandrin.Models.DTOs;

namespace brandrin.Services;

public interface IAuthService
{
    Task<AuthResponse> LoginAsync(LoginRequest request);
    Task<AuthResponse> RegisterAsync(RegisterRequest request);
    Task<UserDto?> GetUserByIdAsync(string id);
    Task<List<UserDto>> GetAllUsersAsync();
    Task<UserDto> UpdateUserAsync(string userId, UpdateUserRequest request);
    bool IsAdmin(User user);
}



