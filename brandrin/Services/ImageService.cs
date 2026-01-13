using System.IO;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;

namespace brandrin.Services;

public class ImageService : IImageService
{
    private readonly IWebHostEnvironment _environment;
    private readonly IConfiguration _configuration;
    private readonly ILogger<ImageService> _logger;

    // Allowed image extensions
    private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg" };
    private static readonly long MaxFileSize = 10 * 1024 * 1024; // 10 MB

    public ImageService(
        IWebHostEnvironment environment,
        IConfiguration configuration,
        ILogger<ImageService> logger)
    {
        _environment = environment;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<string> UploadImageAsync(IFormFile file, string category, string? serviceId = null)
    {
        if (file == null || file.Length == 0)
        {
            throw new ArgumentException("File is empty or null.");
        }

        if (!IsValidImageFile(file))
        {
            throw new ArgumentException("Invalid image file type or size.");
        }

        // Build folder path: images/{serviceId}/{category} or images/{category}
        string categoryFolder;
        if (!string.IsNullOrWhiteSpace(serviceId))
        {
            categoryFolder = Path.Combine("images", serviceId, category);
        }
        else
        {
            categoryFolder = Path.Combine("images", category);
        }

        var uploadPath = Path.Combine(_environment.WebRootPath ?? _environment.ContentRootPath, categoryFolder);

        if (!Directory.Exists(uploadPath))
        {
            Directory.CreateDirectory(uploadPath);
        }

        // Generate unique filename
        var fileExtension = Path.GetExtension(file.FileName).ToLowerInvariant();
        var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
        var filePath = Path.Combine(uploadPath, uniqueFileName);

        // Save file
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Return relative path for database storage
        var relativePath = Path.Combine(categoryFolder, uniqueFileName).Replace("\\", "/");
        _logger.LogInformation($"Image uploaded successfully: {relativePath}");

        return relativePath;
    }

    public Task<bool> DeleteImageAsync(string imagePath)
    {
        if (string.IsNullOrWhiteSpace(imagePath))
        {
            return Task.FromResult(false);
        }

        try
        {
            var fullPath = Path.Combine(_environment.WebRootPath ?? _environment.ContentRootPath, imagePath.TrimStart('/'));

            // Security check: ensure the path is within the web root
            var webRootPath = Path.GetFullPath(_environment.WebRootPath ?? _environment.ContentRootPath);
            var resolvedPath = Path.GetFullPath(fullPath);

            if (!resolvedPath.StartsWith(webRootPath, StringComparison.OrdinalIgnoreCase))
            {
                _logger.LogWarning($"Attempted to delete file outside web root: {imagePath}");
                return Task.FromResult(false);
            }

            if (File.Exists(resolvedPath))
            {
                File.Delete(resolvedPath);
                _logger.LogInformation($"Image deleted successfully: {imagePath}");
                return Task.FromResult(true);
            }

            return Task.FromResult(false);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error deleting image: {imagePath}");
            return Task.FromResult(false);
        }
    }

    public Task<string> GetImageUrlAsync(string imagePath)
    {
        if (string.IsNullOrWhiteSpace(imagePath))
        {
            return Task.FromResult(string.Empty);
        }

        // Return URL path (will be served as static file)
        var url = imagePath.StartsWith("/") ? imagePath : $"/{imagePath}";
        return Task.FromResult(url);
    }

    public bool IsValidImageFile(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return false;
        }

        // Check file size
        if (file.Length > MaxFileSize)
        {
            return false;
        }

        // Check file extension
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        return AllowedExtensions.Contains(extension);
    }
}

