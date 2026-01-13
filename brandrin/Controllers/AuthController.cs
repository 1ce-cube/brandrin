using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using brandrin.Models.DTOs;
using brandrin.Services;
using brandrin.Repositories;

namespace brandrin.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IUserRepository _userRepository;

    public AuthController(IAuthService authService, IUserRepository userRepository)
    {
        _authService = authService;
        _userRepository = userRepository;
    }

    /// <summary>
    /// User login (No authentication required)
    /// </summary>
    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var response = await _authService.LoginAsync(request);
            return Ok(response);
        }
        catch (Exception ex)
        {
            return Unauthorized(new { message = "Invalid username or password." });
        }
    }

    /// <summary>
    /// User registration (No authentication required)
    /// </summary>
    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var response = await _authService.RegisterAsync(request);
            return CreatedAtAction(nameof(GetUser), new { id = response.User.Id }, response);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Get current user information (Requires authentication)
    /// </summary>
    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<UserDto>> GetUser()
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new { message = "User not authenticated." });
        }

        var user = await _authService.GetUserByIdAsync(userId);
        if (user == null)
        {
            return NotFound(new { message = "User not found." });
        }

        return Ok(user);
    }

    /// <summary>
    /// Create user as admin (Admin only, doesn't return auth token)
    /// </summary>
    [HttpPost("users")]
    [Authorize]
    public async Task<ActionResult<UserDto>> CreateUserAsAdmin([FromBody] RegisterRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Check if current user is admin
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new { message = "User not authenticated." });
        }

        var currentUser = await _authService.GetUserByIdAsync(userId);
        if (currentUser == null)
        {
            return Unauthorized(new { message = "User not found." });
        }

        // Get the full user entity to check admin status
        var userEntity = await _userRepository.GetByIdAsync(userId);
        if (userEntity == null || !_authService.IsAdmin(userEntity))
        {
            return Forbid("Only administrators can create users.");
        }

        try
        {
            // Use RegisterAsync but only return the user DTO, not the auth response
            var authResponse = await _authService.RegisterAsync(request);
            return Ok(authResponse.User);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (Exception)
        {
            return StatusCode(500, new { message = "An error occurred while creating the user." });
        }
    }

    /// <summary>
    /// Get all users (Admin only)
    /// </summary>
    [HttpGet("users")]
    [Authorize]
    public async Task<ActionResult<List<UserDto>>> GetAllUsers()
    {
        // Check if current user is admin
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new { message = "User not authenticated." });
        }

        var currentUser = await _authService.GetUserByIdAsync(userId);
        if (currentUser == null)
        {
            return Unauthorized(new { message = "User not found." });
        }

        // Get the full user entity to check admin status
        var userEntity = await _userRepository.GetByIdAsync(userId);
        if (userEntity == null || !_authService.IsAdmin(userEntity))
        {
            return Forbid("Only administrators can access this resource.");
        }

        var users = await _authService.GetAllUsersAsync();
        return Ok(users);
    }

    /// <summary>
    /// Update user information (Admin only)
    /// </summary>
    [HttpPut("users/{id}")]
    [Authorize]
    public async Task<ActionResult<UserDto>> UpdateUser(string id, [FromBody] UpdateUserRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Check if current user is admin
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new { message = "User not authenticated." });
        }

        var currentUser = await _authService.GetUserByIdAsync(userId);
        if (currentUser == null)
        {
            return Unauthorized(new { message = "User not found." });
        }

        // Get the full user entity to check admin status
        var userEntity = await _userRepository.GetByIdAsync(userId);
        if (userEntity == null || !_authService.IsAdmin(userEntity))
        {
            return Forbid("Only administrators can update users.");
        }

        try
        {
            var updatedUser = await _authService.UpdateUserAsync(id, request);
            return Ok(updatedUser);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception)
        {
            return StatusCode(500, new { message = "An error occurred while updating the user." });
        }
    }
}
