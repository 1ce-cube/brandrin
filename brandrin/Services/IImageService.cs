namespace brandrin.Services;

public interface IImageService
{
    Task<string> UploadImageAsync(IFormFile file, string category, string? serviceId = null);
    Task<bool> DeleteImageAsync(string imagePath);
    Task<string> GetImageUrlAsync(string imagePath);
    bool IsValidImageFile(IFormFile file);
}



